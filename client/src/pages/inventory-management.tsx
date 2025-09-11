import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Package, AlertTriangle, ShoppingCart, Calendar, Truck,
  CheckCircle, XCircle, Clock, IndianRupee, TrendingUp,
  FileText, Download, Plus, Shield, Thermometer, Pill
} from "lucide-react";
import { format } from "date-fns";

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minStock: number;
  maxStock: number;
  currentValue: number;
  supplier: string;
  expiryDate?: string;
  lastRestocked: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expiring-soon';
}

interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplier: string;
  items: number;
  totalAmount: number;
  orderDate: string;
  expectedDelivery: string;
  status: 'pending' | 'approved' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'partial' | 'paid';
}

interface Supplier {
  id: string;
  name: string;
  category: string;
  contact: string;
  email: string;
  gstNumber: string;
  rating: number;
  deliveryTime: string;
  paymentTerms: string;
}

export default function InventoryManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("inventory");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showReorderDialog, setShowReorderDialog] = useState(false);

  // Mock data
  const [inventory] = useState<InventoryItem[]>([
    {
      id: "INV001",
      name: "N95 Masks",
      category: "PPE",
      quantity: 450,
      unit: "pieces",
      minStock: 200,
      maxStock: 1000,
      currentValue: 22500,
      supplier: "MedSupply India",
      expiryDate: "2025-06-30",
      lastRestocked: "2024-11-20",
      status: "in-stock"
    },
    {
      id: "INV002",
      name: "Surgical Gloves",
      category: "PPE",
      quantity: 80,
      unit: "boxes",
      minStock: 100,
      maxStock: 500,
      currentValue: 8000,
      supplier: "Healthcare Solutions",
      expiryDate: "2025-12-31",
      lastRestocked: "2024-11-15",
      status: "low-stock"
    },
    {
      id: "INV003",
      name: "Oxygen Cylinders",
      category: "Medical Equipment",
      quantity: 15,
      unit: "units",
      minStock: 10,
      maxStock: 30,
      currentValue: 75000,
      supplier: "Oxygen Supplies Ltd",
      lastRestocked: "2024-12-01",
      status: "in-stock"
    },
    {
      id: "INV004",
      name: "Paracetamol 500mg",
      category: "Medicine",
      quantity: 50,
      unit: "strips",
      minStock: 100,
      maxStock: 500,
      currentValue: 2500,
      supplier: "Apollo Pharmacy",
      expiryDate: "2025-01-15",
      lastRestocked: "2024-10-10",
      status: "expiring-soon"
    },
    {
      id: "INV005",
      name: "BP Monitors",
      category: "Medical Equipment",
      quantity: 0,
      unit: "units",
      minStock: 5,
      maxStock: 20,
      currentValue: 0,
      supplier: "Omron Healthcare",
      lastRestocked: "2024-09-15",
      status: "out-of-stock"
    },
    {
      id: "INV006",
      name: "Sanitizer (5L)",
      category: "Hygiene",
      quantity: 25,
      unit: "bottles",
      minStock: 20,
      maxStock: 100,
      currentValue: 12500,
      supplier: "CleanMax Supplies",
      expiryDate: "2026-03-31",
      lastRestocked: "2024-11-25",
      status: "in-stock"
    }
  ]);

  const [purchaseOrders] = useState<PurchaseOrder[]>([
    {
      id: "PO001",
      orderNumber: "PO/2024/12/001",
      supplier: "MedSupply India",
      items: 5,
      totalAmount: 45000,
      orderDate: "2024-12-08",
      expectedDelivery: "2024-12-15",
      status: "shipped",
      paymentStatus: "partial"
    },
    {
      id: "PO002",
      orderNumber: "PO/2024/12/002",
      supplier: "Healthcare Solutions",
      items: 8,
      totalAmount: 82000,
      orderDate: "2024-12-05",
      expectedDelivery: "2024-12-12",
      status: "approved",
      paymentStatus: "pending"
    },
    {
      id: "PO003",
      orderNumber: "PO/2024/11/015",
      supplier: "Apollo Pharmacy",
      items: 12,
      totalAmount: 35000,
      orderDate: "2024-11-28",
      expectedDelivery: "2024-12-05",
      status: "delivered",
      paymentStatus: "paid"
    }
  ]);

  const [suppliers] = useState<Supplier[]>([
    {
      id: "SUP001",
      name: "MedSupply India",
      category: "PPE & Medical Supplies",
      contact: "+91 98765 43210",
      email: "orders@medsupply.in",
      gstNumber: "29ABCDE1234F1Z5",
      rating: 4.5,
      deliveryTime: "3-5 days",
      paymentTerms: "30 days credit"
    },
    {
      id: "SUP002",
      name: "Healthcare Solutions",
      category: "Medical Equipment",
      contact: "+91 87654 32109",
      email: "sales@healthcaresol.com",
      gstNumber: "27FGHIJ5678K2L6",
      rating: 4.8,
      deliveryTime: "5-7 days",
      paymentTerms: "15 days credit"
    },
    {
      id: "SUP003",
      name: "Apollo Pharmacy",
      category: "Medicines",
      contact: "+91 76543 21098",
      email: "b2b@apollopharmacy.com",
      gstNumber: "36KLMNO9012P3Q7",
      rating: 4.6,
      deliveryTime: "1-2 days",
      paymentTerms: "COD/Immediate"
    }
  ]);

  const inventoryStats = {
    totalItems: 156,
    totalValue: 458000,
    lowStockItems: 12,
    expiringItems: 8,
    pendingOrders: 3
  };

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "ppe", label: "PPE Kits" },
    { value: "medicine", label: "Medicines" },
    { value: "equipment", label: "Medical Equipment" },
    { value: "hygiene", label: "Hygiene Products" },
    { value: "consumables", label: "Consumables" }
  ];

  const equipmentMaintenance = [
    { equipment: "Ventilator #001", lastService: "2024-10-15", nextService: "2025-01-15", status: "Good" },
    { equipment: "ECG Machine #003", lastService: "2024-09-20", nextService: "2024-12-20", status: "Due Soon" },
    { equipment: "Nebulizer #005", lastService: "2024-11-01", nextService: "2025-02-01", status: "Good" },
    { equipment: "Oxygen Concentrator #002", lastService: "2024-08-10", nextService: "2024-12-10", status: "Overdue" }
  ];

  const generatePurchaseOrder = () => {
    toast({
      title: "Purchase Order Generated",
      description: "PO/2024/12/003 has been created and sent to supplier"
    });
  };

  const reorderItem = (itemId: string) => {
    toast({
      title: "Reorder Initiated",
      description: "Automatic reorder has been placed with preferred supplier"
    });
  };

  const exportInventoryReport = () => {
    toast({
      title: "Report Downloaded",
      description: "Inventory report has been exported to Excel"
    });
  };

  const scheduleStockAudit = () => {
    toast({
      title: "Audit Scheduled",
      description: "Physical stock audit scheduled for tomorrow 10 AM"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-stock': return 'default';
      case 'low-stock': return 'secondary';
      case 'out-of-stock': return 'destructive';
      case 'expiring-soon': return 'secondary';
      case 'delivered': return 'default';
      case 'shipped': return 'secondary';
      case 'approved': return 'outline';
      case 'pending': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'default';
      case 'partial': return 'secondary';
      case 'pending': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Package className="h-8 w-8 text-primary" />
            Inventory Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Medical supplies, equipment, and medicine inventory tracking
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportInventoryReport}>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button onClick={generatePurchaseOrder}>
            <Plus className="h-4 w-4 mr-2" />
            New Purchase Order
          </Button>
        </div>
      </div>

      {/* Inventory Stats */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventoryStats.totalItems}</div>
            <p className="text-xs text-muted-foreground">Unique SKUs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(inventoryStats.totalValue / 100000).toFixed(1)}L</div>
            <p className="text-xs text-muted-foreground">Current stock value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{inventoryStats.lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Items need reorder</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{inventoryStats.expiringItems}</div>
            <p className="text-xs text-muted-foreground">Within 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventoryStats.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">In transit</p>
          </CardContent>
        </Card>
      </div>

      {/* Stock Alert */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Stock Alert</AlertTitle>
        <AlertDescription>
          {inventoryStats.lowStockItems} items are running low on stock. 
          {inventoryStats.expiringItems} items are expiring within 30 days. 
          Immediate action required for BP Monitors (Out of Stock).
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="purchase">Purchase Orders</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="equipment">Equipment</TabsTrigger>
          <TabsTrigger value="expiry">Expiry Tracking</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Current Inventory</CardTitle>
              <CardDescription>
                Real-time stock levels and inventory status
              </CardDescription>
              <div className="flex gap-2 mt-4">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input placeholder="Search inventory..." className="max-w-sm" />
                <Button variant="outline" onClick={scheduleStockAudit}>
                  <FileText className="h-4 w-4 mr-2" />
                  Stock Audit
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Min/Max</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>
                        <div>
                          <span className="font-medium">{item.quantity}</span>
                          <span className="text-sm text-muted-foreground"> {item.unit}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{item.minStock}/{item.maxStock}</div>
                          <Progress 
                            value={(item.quantity / item.maxStock) * 100} 
                            className="w-16 h-1 mt-1"
                          />
                        </div>
                      </TableCell>
                      <TableCell>₹{item.currentValue.toLocaleString()}</TableCell>
                      <TableCell className="text-sm">{item.supplier}</TableCell>
                      <TableCell>
                        {item.expiryDate ? (
                          <span className={
                            new Date(item.expiryDate) < new Date('2025-02-01') 
                              ? "text-red-500 font-medium" 
                              : ""
                          }>
                            {format(new Date(item.expiryDate), "dd MMM yyyy")}
                          </span>
                        ) : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(item.status)}>
                          {item.status.replace('-', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {item.status === 'low-stock' || item.status === 'out-of-stock' ? (
                          <Button 
                            size="sm"
                            onClick={() => reorderItem(item.id)}
                          >
                            Reorder
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost">
                            View
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="purchase" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Purchase Orders</CardTitle>
              <CardDescription>
                Track and manage purchase orders with suppliers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order Number</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Order Date</TableHead>
                    <TableHead>Expected Delivery</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchaseOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.orderNumber}</TableCell>
                      <TableCell>{order.supplier}</TableCell>
                      <TableCell>{order.items}</TableCell>
                      <TableCell>₹{order.totalAmount.toLocaleString()}</TableCell>
                      <TableCell>{format(new Date(order.orderDate), "dd MMM")}</TableCell>
                      <TableCell>{format(new Date(order.expectedDelivery), "dd MMM")}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getPaymentStatusColor(order.paymentStatus)}>
                          {order.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Quick Purchase Form */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Quick Purchase Order</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label>Supplier</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select supplier" />
                        </SelectTrigger>
                        <SelectContent>
                          {suppliers.map((supplier) => (
                            <SelectItem key={supplier.id} value={supplier.id}>
                              {supplier.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Urgency</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select urgency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normal (5-7 days)</SelectItem>
                          <SelectItem value="urgent">Urgent (2-3 days)</SelectItem>
                          <SelectItem value="emergency">Emergency (24 hours)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button className="w-full" onClick={generatePurchaseOrder}>
                        Create Order
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Supplier Management</CardTitle>
              <CardDescription>
                Manage supplier information and performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {suppliers.map((supplier) => (
                  <Card key={supplier.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{supplier.name}</CardTitle>
                          <CardDescription>{supplier.category}</CardDescription>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{supplier.rating}</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Contact:</span>
                          <span className="font-medium">{supplier.contact}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Email:</span>
                          <span className="font-medium">{supplier.email}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>GST Number:</span>
                          <span className="font-medium">{supplier.gstNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Delivery Time:</span>
                          <span className="font-medium">{supplier.deliveryTime}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Payment Terms:</span>
                          <span className="font-medium">{supplier.paymentTerms}</span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" variant="outline" className="flex-1">
                            View Orders
                          </Button>
                          <Button size="sm" className="flex-1">
                            Place Order
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Button className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Add New Supplier
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="equipment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Medical Equipment Management</CardTitle>
              <CardDescription>
                Track equipment maintenance and calibration schedules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Last Service</TableHead>
                    <TableHead>Next Service</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {equipmentMaintenance.map((equipment, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{equipment.equipment}</TableCell>
                      <TableCell>{format(new Date(equipment.lastService), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        <span className={
                          equipment.status === "Overdue" ? "text-red-500 font-medium" :
                          equipment.status === "Due Soon" ? "text-orange-500 font-medium" : ""
                        }>
                          {format(new Date(equipment.nextService), "dd MMM yyyy")}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          equipment.status === "Good" ? "default" :
                          equipment.status === "Due Soon" ? "secondary" : "destructive"
                        }>
                          {equipment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          Schedule Service
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Equipment Categories */}
              <div className="mt-4 grid gap-4 md:grid-cols-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Life Support</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">8</div>
                    <p className="text-xs text-muted-foreground">Units operational</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Monitoring</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">15</div>
                    <p className="text-xs text-muted-foreground">Devices active</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Mobility Aids</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">22</div>
                    <p className="text-xs text-muted-foreground">Available for rent</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Diagnostic</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">12</div>
                    <p className="text-xs text-muted-foreground">Calibrated & ready</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expiry" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expiry Tracking</CardTitle>
              <CardDescription>
                Monitor expiry dates for medicines and consumables
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert className="mb-4" variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Critical Alert</AlertTitle>
                <AlertDescription>
                  4 items are expiring within the next 30 days. Immediate action required to prevent wastage.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base text-red-500">Expiring in 0-30 days</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 border rounded">
                        <div>
                          <p className="font-medium">Paracetamol 500mg</p>
                          <p className="text-sm text-muted-foreground">50 strips</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="destructive">15 Jan 2025</Badge>
                          <p className="text-sm mt-1">15 days left</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-2 border rounded">
                        <div>
                          <p className="font-medium">Antiseptic Solution</p>
                          <p className="text-sm text-muted-foreground">10 bottles</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="destructive">25 Jan 2025</Badge>
                          <p className="text-sm mt-1">25 days left</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base text-orange-500">Expiring in 31-60 days</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 border rounded">
                        <div>
                          <p className="font-medium">Surgical Gauze</p>
                          <p className="text-sm text-muted-foreground">100 packs</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary">10 Feb 2025</Badge>
                          <p className="text-sm mt-1">41 days left</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Expiry Prevention Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Button className="w-full" variant="outline">
                        <Truck className="h-4 w-4 mr-2" />
                        Transfer to Active Branches
                      </Button>
                      <Button className="w-full" variant="outline">
                        <Shield className="h-4 w-4 mr-2" />
                        Return to Supplier
                      </Button>
                      <Button className="w-full" variant="outline">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Create Usage Campaign
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Reports</CardTitle>
              <CardDescription>
                Generate and download inventory analytics reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Stock Valuation Report</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Complete inventory valuation with category-wise breakdown
                    </p>
                    <Button className="w-full" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Generate Report
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">ABC Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Categorize inventory by value and consumption rate
                    </p>
                    <Button className="w-full" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Generate Report
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Consumption Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Monthly consumption patterns and forecasting
                    </p>
                    <Button className="w-full" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Generate Report
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Supplier Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Delivery times, quality metrics, and pricing analysis
                    </p>
                    <Button className="w-full" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Generate Report
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Inventory KPIs */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Key Performance Indicators</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Stock Turnover</p>
                      <p className="text-xl font-bold">4.2x</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Carrying Cost</p>
                      <p className="text-xl font-bold">₹52K/month</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Stock Accuracy</p>
                      <p className="text-xl font-bold">96.5%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Fill Rate</p>
                      <p className="text-xl font-bold">98.2%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}