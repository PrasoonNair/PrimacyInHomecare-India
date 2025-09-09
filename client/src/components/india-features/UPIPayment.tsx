import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { QrCode, Smartphone, Copy, CheckCircle, IndianRupee, TrendingUp, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function UPIPayment() {
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [upiId] = useState('cmsindia@paytm');
  const [paymentLink, setPaymentLink] = useState('');

  const generateUPILink = () => {
    const upiLink = `upi://pay?pa=${upiId}&pn=CMS%20India&am=${amount}&cu=INR&tn=Healthcare%20Service%20Payment`;
    setPaymentLink(upiLink);
    
    // Generate QR code (would use QR library in production)
    console.log('Generated UPI Link:', upiLink);
    
    toast({
      title: "Payment Link Generated",
      description: `Amount: ₹${amount}`,
    });
  };

  const copyUPIId = () => {
    navigator.clipboard.writeText(upiId);
    toast({
      title: "Copied",
      description: "UPI ID copied to clipboard",
    });
  };

  const paymentMethods = [
    { name: 'Google Pay', icon: '📱', color: 'bg-blue-500' },
    { name: 'PhonePe', icon: '💜', color: 'bg-purple-500' },
    { name: 'Paytm', icon: '💙', color: 'bg-sky-500' },
    { name: 'BHIM', icon: '🏛️', color: 'bg-orange-500' }
  ];

  const recentTransactions = [
    { id: 'TXN001', patient: 'Rajesh Gupta', amount: 2500, status: 'success', time: '10 mins ago' },
    { id: 'TXN002', patient: 'Kamala Nair', amount: 1800, status: 'success', time: '1 hour ago' },
    { id: 'TXN003', patient: 'Amit Singh', amount: 3200, status: 'pending', time: '2 hours ago' },
    { id: 'TXN004', patient: 'Priya Sharma', amount: 1500, status: 'success', time: '3 hours ago' }
  ];

  const paymentStats = {
    todayCollection: 45600,
    pendingAmount: 12300,
    successRate: 94,
    avgPaymentTime: '2.3 mins'
  };

  return (
    <div className="space-y-4">
      {/* Payment Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Today's Collection</p>
                <p className="text-xl font-bold">₹{paymentStats.todayCollection.toLocaleString('en-IN')}</p>
              </div>
              <IndianRupee className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Pending</p>
                <p className="text-xl font-bold">₹{paymentStats.pendingAmount.toLocaleString('en-IN')}</p>
              </div>
              <IndianRupee className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Success Rate</p>
                <p className="text-xl font-bold">{paymentStats.successRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Time</p>
                <p className="text-xl font-bold">{paymentStats.avgPaymentTime}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* UPI Payment Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            UPI Payment Collection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Payment Form */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  data-testid="input-amount"
                />
              </div>

              <div>
                <Label htmlFor="upi">UPI ID</Label>
                <div className="flex gap-2">
                  <Input
                    id="upi"
                    value={upiId}
                    readOnly
                    className="font-mono"
                    data-testid="input-upi-id"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyUPIId}
                    data-testid="button-copy-upi"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={generateUPILink}
                  disabled={!amount}
                  data-testid="button-generate-qr"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  Generate QR
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  disabled={!paymentLink}
                  data-testid="button-send-link"
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Send Link
                </Button>
              </div>

              {/* Payment Apps */}
              <div>
                <p className="text-sm font-medium mb-2">Accepted via</p>
                <div className="flex gap-2">
                  {paymentMethods.map((method, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-1 px-3 py-2 border rounded-lg hover:bg-gray-50"
                    >
                      <span>{method.icon}</span>
                      <span className="text-xs">{method.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* QR Code Display */}
            <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg">
              {paymentLink ? (
                <div className="text-center">
                  <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                    <QrCode className="h-32 w-32 text-gray-400" />
                  </div>
                  <p className="text-sm font-medium mb-2">Scan to Pay ₹{amount}</p>
                  <Button variant="outline" size="sm" data-testid="button-download-qr">
                    <Download className="h-4 w-4 mr-1" />
                    Download QR
                  </Button>
                </div>
              ) : (
                <div className="text-center text-gray-400">
                  <QrCode className="h-24 w-24 mx-auto mb-2" />
                  <p className="text-sm">QR code will appear here</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-medium mb-3">Recent Transactions</h3>
            <div className="space-y-2">
              {recentTransactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      txn.status === 'success' ? 'bg-green-500' : 'bg-yellow-500'
                    }`} />
                    <div>
                      <p className="text-sm font-medium">{txn.patient}</p>
                      <p className="text-xs text-gray-500">{txn.id} • {txn.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">₹{txn.amount}</span>
                    <Badge variant={txn.status === 'success' ? 'default' : 'secondary'}>
                      {txn.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}