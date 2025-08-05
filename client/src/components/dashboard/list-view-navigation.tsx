import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  List, 
  LayoutGrid, 
  Plus, 
  Search, 
  Filter,
  Eye,
  Edit,
  Trash2,
  ArrowUpDown,
  FileText,
  Users,
  Building2,
  ClipboardList,
  Calendar,
  Activity
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";

interface ListItem {
  id: string;
  title: string;
  subtitle?: string;
  status: string;
  priority?: string;
  date?: string;
  assignedTo?: string;
  type: string;
  actions?: string[];
}

interface ListViewNavigationProps {
  title: string;
  items: ListItem[];
  viewType?: 'referrals' | 'care-teams' | 'reports' | 'shifts' | 'clients' | 'assessments';
  onItemClick?: (item: ListItem) => void;
  onCreateNew?: () => void;
  isLoading?: boolean;
  showFilters?: boolean;
  showSearch?: boolean;
  columns?: string[];
}

export default function ListViewNavigation({
  title,
  items,
  viewType = 'referrals',
  onItemClick,
  onCreateNew,
  isLoading = false,
  showFilters = true,
  showSearch = true,
  columns = ['title', 'status', 'date', 'assignedTo']
}: ListViewNavigationProps) {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter and sort items
  const filteredItems = items
    .filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.subtitle?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const aValue = a[sortBy as keyof ListItem] || '';
      const bValue = b[sortBy as keyof ListItem] || '';
      const comparison = aValue.toString().localeCompare(bValue.toString());
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'urgent':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'referral':
        return <FileText className="w-4 h-4" />;
      case 'care-team':
        return <Users className="w-4 h-4" />;
      case 'client':
        return <Building2 className="w-4 h-4" />;
      case 'assessment':
        return <ClipboardList className="w-4 h-4" />;
      case 'shift':
        return <Calendar className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredItems.map((item) => (
        <Card 
          key={item.id} 
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => onItemClick?.(item)}
          data-testid={`grid-item-${item.id}`}
        >
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                {getTypeIcon(item.type)}
                <CardTitle className="text-sm font-medium truncate">
                  {item.title}
                </CardTitle>
              </div>
              <Badge className={getStatusColor(item.status)} variant="secondary">
                {item.status}
              </Badge>
            </div>
            {item.subtitle && (
              <p className="text-xs text-muted-foreground truncate">
                {item.subtitle}
              </p>
            )}
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              {item.date && <span>{new Date(item.date).toLocaleDateString()}</span>}
              {item.assignedTo && <span>{item.assignedTo}</span>}
            </div>
            {item.priority && (
              <Badge className={`${getPriorityColor(item.priority)} mt-2`} variant="secondary">
                {item.priority}
              </Badge>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderListView = () => (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            {columns.includes('title') && (
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('title')}
                data-testid="header-title"
              >
                <div className="flex items-center gap-1">
                  {t('name')}
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
            )}
            {columns.includes('status') && (
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('status')}
                data-testid="header-status"
              >
                <div className="flex items-center gap-1">
                  {t('status')}
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
            )}
            {columns.includes('priority') && (
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('priority')}
                data-testid="header-priority"
              >
                <div className="flex items-center gap-1">
                  Priority
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
            )}
            {columns.includes('date') && (
              <TableHead 
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('date')}
                data-testid="header-date"
              >
                <div className="flex items-center gap-1">
                  {t('date')}
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
            )}
            {columns.includes('assignedTo') && (
              <TableHead>Assigned To</TableHead>
            )}
            <TableHead className="w-32">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredItems.map((item) => (
            <TableRow 
              key={item.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onItemClick?.(item)}
              data-testid={`list-item-${item.id}`}
            >
              <TableCell>{getTypeIcon(item.type)}</TableCell>
              {columns.includes('title') && (
                <TableCell>
                  <div>
                    <div className="font-medium">{item.title}</div>
                    {item.subtitle && (
                      <div className="text-xs text-muted-foreground truncate">
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                </TableCell>
              )}
              {columns.includes('status') && (
                <TableCell>
                  <Badge className={getStatusColor(item.status)} variant="secondary">
                    {item.status}
                  </Badge>
                </TableCell>
              )}
              {columns.includes('priority') && item.priority && (
                <TableCell>
                  <Badge className={getPriorityColor(item.priority)} variant="secondary">
                    {item.priority}
                  </Badge>
                </TableCell>
              )}
              {columns.includes('date') && (
                <TableCell>
                  {item.date ? new Date(item.date).toLocaleDateString() : '-'}
                </TableCell>
              )}
              {columns.includes('assignedTo') && (
                <TableCell>{item.assignedTo || '-'}</TableCell>
              )}
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" data-testid={`action-view-${item.id}`}>
                    <Eye className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" data-testid={`action-edit-${item.id}`}>
                    <Edit className="w-3 h-3" />
                  </Button>
                  {item.actions?.includes('delete') && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700"
                      data-testid={`action-delete-${item.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="h-10 bg-muted rounded w-32"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-3 bg-muted rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold" data-testid="list-view-title">{title}</h1>
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center border rounded-lg p-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              data-testid="button-grid-view"
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              data-testid="button-list-view"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
          
          {onCreateNew && (
            <Button onClick={onCreateNew} data-testid="button-create-new">
              <Plus className="w-4 h-4 mr-2" />
              {t('create')}
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="flex flex-col sm:flex-row gap-4">
          {showSearch && (
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder={`${t('search')}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
          )}
          
          <Select value={statusFilter} onValueChange={setStatusFilter} data-testid="select-status-filter">
            <SelectTrigger className="w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Items Count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredItems.length} of {items.length} items
      </div>

      {/* Content */}
      {filteredItems.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-muted-foreground">
            <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No items found</p>
            <p className="text-sm">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : `No ${viewType} available at the moment`
              }
            </p>
            {onCreateNew && (
              <Button onClick={onCreateNew} className="mt-4" data-testid="button-create-first">
                <Plus className="w-4 h-4 mr-2" />
                Create First {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          {viewMode === 'grid' ? renderGridView() : renderListView()}
        </>
      )}
    </div>
  );
}