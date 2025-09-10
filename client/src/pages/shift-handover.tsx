import { ShiftHandoverModule } from "@/components/operational/shift-handover";
import { BrandedHeader } from "@/components/branded-header";

export default function ShiftHandover() {
  return (
    <div className="p-6 space-y-6">
      <BrandedHeader 
        title="Shift Handover" 
        subtitle="Ensure seamless care continuity between shifts" 
      />
      <ShiftHandoverModule />
    </div>
  );
}