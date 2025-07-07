import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Edit2, Trash2, Building2, Globe, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { Competitor, InsertCompetitor } from '@shared/schema';

interface CompetitorManagerProps {
  organizationId: number;
}

export function CompetitorManager({ organizationId }: CompetitorManagerProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCompetitor, setEditingCompetitor] = useState<Competitor | null>(null);

  // Fetch competitors
  const { data: competitors = [], isLoading } = useQuery({
    queryKey: ['/api/competitors', organizationId],
    queryFn: () => fetch(`/api/competitors?organizationId=${organizationId}`).then(res => res.json()),
  });

  // Create competitor mutation
  const createMutation = useMutation({
    mutationFn: (data: InsertCompetitor) => apiRequest('/api/competitors', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/competitors'] });
      setIsDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Competitor added successfully',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to add competitor',
        variant: 'destructive',
      });
    },
  });

  // Update competitor mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Competitor> }) => 
      apiRequest(`/api/competitors/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/competitors'] });
      setEditingCompetitor(null);
      setIsDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Competitor updated successfully',
      });
    },
  });

  // Delete competitor mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/competitors/${id}`, {
      method: 'DELETE',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/competitors'] });
      toast({
        title: 'Success',
        description: 'Competitor removed successfully',
      });
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    const data = {
      organizationId,
      name: formData.get('name') as string,
      website: formData.get('website') as string,
      industry: formData.get('industry') as string,
      description: formData.get('description') as string,
      isActive: true,
    };

    if (editingCompetitor) {
      updateMutation.mutate({ id: editingCompetitor.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const toggleCompetitorStatus = (competitor: Competitor) => {
    updateMutation.mutate({
      id: competitor.id,
      data: { isActive: !competitor.isActive }
    });
  };

  const openEditDialog = (competitor: Competitor) => {
    setEditingCompetitor(competitor);
    setIsDialogOpen(true);
  };

  const openCreateDialog = () => {
    setEditingCompetitor(null);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingCompetitor(null);
  };

  if (isLoading) {
    return <div>Loading competitors...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Competitor Tracking</h3>
          <p className="text-sm text-gray-500">
            Define competitors to track in AI responses
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Add Competitor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>
                {editingCompetitor ? 'Edit Competitor' : 'Add New Competitor'}
              </DialogTitle>
              <DialogDescription>
                Add a competitor to track their mentions in AI responses.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Company Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g., Acme Corp"
                  defaultValue={editingCompetitor?.name || ''}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website URL</Label>
                <Input
                  id="website"
                  name="website"
                  type="url"
                  placeholder="https://example.com"
                  defaultValue={editingCompetitor?.website || ''}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Select name="industry" defaultValue={editingCompetitor?.industry || ''}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="manufacturing">Manufacturing</SelectItem>
                    <SelectItem value="consulting">Consulting</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Brief description of the competitor..."
                  defaultValue={editingCompetitor?.description || ''}
                  rows={3}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editingCompetitor ? 'Update' : 'Add'} Competitor
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {competitors.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Building2 className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium">No competitors defined</h3>
              <p className="mt-2 text-sm text-gray-500">
                Add competitors to start tracking their mentions in AI responses
              </p>
              <Button className="mt-4" onClick={openCreateDialog}>
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Competitor
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {competitors.map((competitor: Competitor) => (
            <Card key={competitor.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{competitor.name}</CardTitle>
                    <div className="flex items-center mt-1 text-sm text-gray-500">
                      <Globe className="mr-1 h-3 w-3" />
                      <a
                        href={competitor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-600 truncate"
                      >
                        {competitor.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleCompetitorStatus(competitor)}
                      className="h-8 w-8 p-0"
                    >
                      {competitor.isActive ? (
                        <Eye className="h-4 w-4 text-green-600" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEditDialog(competitor)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(competitor.id)}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {competitor.industry && (
                    <Badge variant="secondary" className="text-xs">
                      {competitor.industry}
                    </Badge>
                  )}
                  {competitor.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {competitor.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>
                      Status: {competitor.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span>
                      Added {new Date(competitor.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}