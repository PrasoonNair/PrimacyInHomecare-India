package com.primacycare.finance.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

/**
 * Billing Service Implementation
 * Implements Kerala pricing model with tiered discounts
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class BillingServiceImpl implements BillingService {

    private static final BigDecimal BASE_HOURLY_RATE = new BigDecimal("300.00");
    private static final BigDecimal GST_RATE = new BigDecimal("0.18"); // 18% GST

    private final InvoiceRepository invoiceRepository;
    private final VisitRepository visitRepository;
    private final ClientRepository clientRepository;
    private final CarePackageRepository carePackageRepository;

    @Override
    @Transactional
    public InvoiceDto generateInvoice(UUID clientId, LocalDate startDate, LocalDate endDate) {
        log.info("Generating invoice for client: {} from {} to {}", 
                clientId, startDate, endDate);

        Client client = clientRepository.findById(clientId)
            .orElseThrow(() -> new ClientNotFoundException("Client not found"));

        // Get all visits in the period
        List<Visit> visits = visitRepository.findByClientAndDateRange(
            clientId, startDate, endDate
        );

        if (visits.isEmpty()) {
            throw new NoVisitsException("No visits found for the billing period");
        }

        // TODO: Business Rule - Kerala pricing model
        // Base rate: ₹300/hour
        // Tier 1 (0-50 hours): No discount
        // Tier 2 (51-100 hours): 10% discount
        // Tier 3 (101-150 hours): 15% discount
        // Tier 4 (>150 hours): 20% discount
        
        BigDecimal totalHours = calculateTotalHours(visits);
        BigDecimal discountPercentage = calculateDiscountPercentage(totalHours);
        
        // Calculate base amount
        BigDecimal baseAmount = totalHours.multiply(BASE_HOURLY_RATE);
        
        // Apply discount
        BigDecimal discountAmount = baseAmount.multiply(discountPercentage)
            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        BigDecimal subtotal = baseAmount.subtract(discountAmount);
        
        // TODO: Business Rule - Package pricing override
        // If client has active care package, use package rates
        Optional<ClientPackage> activePackage = carePackageRepository
            .findActivePackageForClient(clientId, LocalDate.now());
        
        if (activePackage.isPresent()) {
            subtotal = applyPackagePricing(activePackage.get(), totalHours, subtotal);
        }
        
        // TODO: Business Rule - GST calculation
        // GST applicable only for amounts above ₹10,000
        BigDecimal taxAmount = BigDecimal.ZERO;
        if (subtotal.compareTo(new BigDecimal("10000")) > 0) {
            taxAmount = subtotal.multiply(GST_RATE)
                .setScale(2, RoundingMode.HALF_UP);
        }
        
        // TODO: Business Rule - Round off to nearest rupee
        BigDecimal totalAmount = subtotal.add(taxAmount)
            .setScale(0, RoundingMode.HALF_UP);
        
        // Generate line items
        List<InvoiceLineItemDto> lineItems = generateLineItems(visits);
        
        // TODO: Business Rule - Invoice number generation
        // Format: INV-YYYY-MM-NNNNN (e.g., INV-2025-01-00001)
        String invoiceNumber = generateInvoiceNumber();
        
        // Create invoice
        Invoice invoice = Invoice.builder()
            .invoiceNumber(invoiceNumber)
            .clientId(clientId)
            .billingPeriodStart(startDate)
            .billingPeriodEnd(endDate)
            .totalHours(totalHours)
            .hourlyRate(BASE_HOURLY_RATE)
            .subtotal(subtotal)
            .taxAmount(taxAmount)
            .discountAmount(discountAmount)
            .totalAmount(totalAmount)
            .status(InvoiceStatus.DRAFT)
            .dueDate(LocalDate.now().plusDays(30)) // 30 days payment terms
            .lineItems(convertToJson(lineItems))
            .build();
        
        invoice = invoiceRepository.save(invoice);
        
        // TODO: Business Rule - Auto-approval for amounts < ₹5000
        if (totalAmount.compareTo(new BigDecimal("5000")) < 0) {
            invoice.setStatus(InvoiceStatus.APPROVED);
            invoiceRepository.save(invoice);
        }
        
        return invoiceMapper.toDto(invoice);
    }

    @Override
    @Transactional
    public PayrollDto calculatePayroll(UUID staffId, LocalDate startDate, LocalDate endDate) {
        log.info("Calculating payroll for staff: {} from {} to {}", 
                staffId, startDate, endDate);

        Staff staff = staffRepository.findById(staffId)
            .orElseThrow(() -> new StaffNotFoundException("Staff not found"));

        // Get all shifts in the period
        List<Shift> shifts = shiftRepository.findByStaffAndDateRange(
            staffId, startDate, endDate
        );

        // TODO: Business Rule - Kerala minimum wage compliance
        // Minimum wage: ₹500/day or ₹62.50/hour
        // Skilled workers: ₹700/day or ₹87.50/hour
        BigDecimal minimumHourlyWage = staff.isSkilled() ? 
            new BigDecimal("87.50") : new BigDecimal("62.50");

        // TODO: Business Rule - Wage calculation formula
        // Base wage: ₹9.62/hour (₹24,000 annual cap / 2496 hours)
        // But ensure minimum wage compliance
        BigDecimal effectiveHourlyRate = staff.getHourlyRate() != null ?
            staff.getHourlyRate() : new BigDecimal("9.62");
        
        effectiveHourlyRate = effectiveHourlyRate.max(minimumHourlyWage);

        // Calculate hours
        BigDecimal regularHours = BigDecimal.ZERO;
        BigDecimal overtimeHours = BigDecimal.ZERO;
        BigDecimal holidayHours = BigDecimal.ZERO;
        BigDecimal nightShiftHours = BigDecimal.ZERO;

        for (Shift shift : shifts) {
            BigDecimal shiftHours = new BigDecimal(shift.getTotalHours());
            
            // TODO: Business Rule - Overtime calculation
            // >8 hours/day or >48 hours/week = overtime (1.5x)
            if (shift.getTotalHours() > 8) {
                regularHours = regularHours.add(new BigDecimal("8"));
                overtimeHours = overtimeHours.add(shiftHours.subtract(new BigDecimal("8")));
            } else {
                regularHours = regularHours.add(shiftHours);
            }
            
            // TODO: Business Rule - Holiday pay (2x rate)
            if (isHoliday(shift.getDate())) {
                holidayHours = holidayHours.add(shiftHours);
            }
            
            // TODO: Business Rule - Night shift allowance
            // 10PM to 6AM shifts get 20% additional pay
            if (isNightShift(shift)) {
                nightShiftHours = nightShiftHours.add(shiftHours);
            }
        }

        // Calculate gross pay
        BigDecimal regularPay = regularHours.multiply(effectiveHourlyRate);
        BigDecimal overtimePay = overtimeHours.multiply(effectiveHourlyRate)
            .multiply(new BigDecimal("1.5"));
        BigDecimal holidayPay = holidayHours.multiply(effectiveHourlyRate)
            .multiply(new BigDecimal("2"));
        BigDecimal nightShiftAllowance = nightShiftHours.multiply(effectiveHourlyRate)
            .multiply(new BigDecimal("0.2"));
        
        BigDecimal grossPay = regularPay
            .add(overtimePay)
            .add(holidayPay)
            .add(nightShiftAllowance);

        // TODO: Business Rule - Deductions
        Map<String, BigDecimal> deductions = new HashMap<>();
        
        // Provident Fund (12% of basic pay)
        BigDecimal pfDeduction = regularPay.multiply(new BigDecimal("0.12"))
            .setScale(2, RoundingMode.HALF_UP);
        deductions.put("PF", pfDeduction);
        
        // Professional Tax (Kerala slabs)
        BigDecimal professionalTax = calculateProfessionalTax(grossPay);
        deductions.put("Professional Tax", professionalTax);
        
        // ESI (0.75% if salary < ₹21,000/month)
        if (grossPay.compareTo(new BigDecimal("21000")) < 0) {
            BigDecimal esiDeduction = grossPay.multiply(new BigDecimal("0.0075"))
                .setScale(2, RoundingMode.HALF_UP);
            deductions.put("ESI", esiDeduction);
        }
        
        // TODO: Business Rule - Annual salary cap check
        // Maximum annual salary: ₹24,000
        BigDecimal yearToDateEarnings = payrollRepository
            .getYearToDateEarnings(staffId, startDate.getYear());
        
        if (yearToDateEarnings.add(grossPay).compareTo(new BigDecimal("24000")) > 0) {
            grossPay = new BigDecimal("24000").subtract(yearToDateEarnings);
            log.warn("Staff {} reached annual salary cap", staffId);
        }
        
        // Calculate net pay
        BigDecimal totalDeductions = deductions.values().stream()
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal netPay = grossPay.subtract(totalDeductions);
        
        // Create payroll record
        Payroll payroll = Payroll.builder()
            .staffId(staffId)
            .payPeriodStart(startDate)
            .payPeriodEnd(endDate)
            .regularHours(regularHours)
            .overtimeHours(overtimeHours)
            .holidayHours(holidayHours)
            .grossPay(grossPay)
            .deductions(deductions)
            .netPay(netPay)
            .status(PayrollStatus.PENDING)
            .build();
        
        payroll = payrollRepository.save(payroll);
        
        return payrollMapper.toDto(payroll);
    }

    private BigDecimal calculateDiscountPercentage(BigDecimal totalHours) {
        // TODO: Business Rule - Tiered discount structure
        if (totalHours.compareTo(new BigDecimal("50")) <= 0) {
            return BigDecimal.ZERO; // No discount
        } else if (totalHours.compareTo(new BigDecimal("100")) <= 0) {
            return new BigDecimal("10"); // 10% discount
        } else if (totalHours.compareTo(new BigDecimal("150")) <= 0) {
            return new BigDecimal("15"); // 15% discount
        } else {
            return new BigDecimal("20"); // 20% discount
        }
    }

    private BigDecimal calculateProfessionalTax(BigDecimal monthlyIncome) {
        // TODO: Business Rule - Kerala Professional Tax slabs
        // Up to ₹2,999: Nil
        // ₹3,000 - ₹4,999: ₹20
        // ₹5,000 - ₹9,999: ₹40
        // ₹10,000 - ₹14,999: ₹80
        // ₹15,000 - ₹19,999: ₹120
        // ₹20,000 and above: ₹200
        
        if (monthlyIncome.compareTo(new BigDecimal("3000")) < 0) {
            return BigDecimal.ZERO;
        } else if (monthlyIncome.compareTo(new BigDecimal("5000")) < 0) {
            return new BigDecimal("20");
        } else if (monthlyIncome.compareTo(new BigDecimal("10000")) < 0) {
            return new BigDecimal("40");
        } else if (monthlyIncome.compareTo(new BigDecimal("15000")) < 0) {
            return new BigDecimal("80");
        } else if (monthlyIncome.compareTo(new BigDecimal("20000")) < 0) {
            return new BigDecimal("120");
        } else {
            return new BigDecimal("200");
        }
    }

    private boolean isHoliday(LocalDate date) {
        // TODO: Business Rule - Kerala public holidays
        // Include national holidays and Kerala-specific festivals
        Set<LocalDate> holidays2025 = Set.of(
            LocalDate.of(2025, 1, 1),   // New Year
            LocalDate.of(2025, 1, 26),  // Republic Day
            LocalDate.of(2025, 4, 10),  // Vishu
            LocalDate.of(2025, 8, 15),  // Independence Day
            LocalDate.of(2025, 8, 28),  // Onam
            LocalDate.of(2025, 10, 2),  // Gandhi Jayanti
            LocalDate.of(2025, 12, 25)  // Christmas
        );
        return holidays2025.contains(date);
    }
}