import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Upload, Download, Eye, Edit2, Trash2, Copy, Settings, Image, Palette, Monitor, Smartphone, Grid, List } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface LogoVariation {
  id: string;
  name: string;
  description?: string;
  category: 'primary' | 'secondary' | 'icon' | 'wordmark' | 'symbol' | 'alternate';
  format: 'svg' | 'png' | 'jpg' | 'webp';
  size: 'small' | 'medium' | 'large' | 'extra-large';
  theme: 'light' | 'dark' | 'color' | 'monochrome';
  usage: 'web' | 'print' | 'mobile' | 'social' | 'email' | 'all';
  fileSize: number;
  dimensions: { width: number; height: number };
  url: string;
  previewUrl: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  tags: string[];
}

export default function LogoManagement() {
  const [selectedVariation, setSelectedVariation] = useState<LogoVariation | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterTheme, setFilterTheme] = useState<string>('all');
  const [filterUsage, setFilterUsage] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch logo variations
  const { data: logoVariations = [], isLoading } = useQuery({
    queryKey: ['/api/logos/variations'],
    queryFn: async () => {
      const response = await fetch('/api/logos/variations', {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch logo variations');
      return response.json();
    },
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/logos/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/logos/variations'] });
      toast({
        title: "Logo uploaded successfully",
        description: "Your logo variation has been added to the library.",
      });
      setIsUploading(false);
      setUploadProgress(0);
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
      setIsUploading(false);
      setUploadProgress(0);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/logos/variations/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Delete failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/logos/variations'] });
      toast({
        title: "Logo deleted",
        description: "Logo variation has been removed from the library.",
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<LogoVariation> }) => {
      const response = await fetch(`/api/logos/variations/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Update failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/logos/variations'] });
      toast({
        title: "Logo updated",
        description: "Logo variation has been updated successfully.",
      });
    },
  });

  const handleFileUpload = async (files: FileList) => {
    if (!files.length) return;

    setIsUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append('logo', file);
      formData.append('category', 'primary');
      formData.append('theme', 'color');
      formData.append('usage', 'web');
      formData.append('size', 'medium');

      try {
        await uploadMutation.mutateAsync(formData);
        setUploadProgress(((i + 1) / files.length) * 100);
      } catch (error) {
        break;
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const filteredLogos = logoVariations.filter((logo: LogoVariation) => {
    const matchesSearch = logo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         logo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         logo.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || logo.category === filterCategory;
    const matchesTheme = filterTheme === 'all' || logo.theme === filterTheme;
    const matchesUsage = filterUsage === 'all' || logo.usage === filterUsage || logo.usage === 'all';
    
    return matchesSearch && matchesCategory && matchesTheme && matchesUsage;
  });

  const getCategoryColor = (category: string) => {
    const colors = {
      primary: 'bg-blue-100 text-blue-800',
      secondary: 'bg-green-100 text-green-800',
      icon: 'bg-purple-100 text-purple-800',
      wordmark: 'bg-orange-100 text-orange-800',
      symbol: 'bg-red-100 text-red-800',
      alternate: 'bg-gray-100 text-gray-800',
    };
    return colors[category as keyof typeof colors] || colors.alternate;
  };

  const getThemeIcon = (theme: string) => {
    switch (theme) {
      case 'light': return '☀️';
      case 'dark': return '🌙';
      case 'color': return '🎨';
      case 'monochrome': return '⚫';
      default: return '🎨';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Logo Management</h1>
          <p className="text-slate-400">Manage your brand's logo variations and assets</p>
        </div>

        {/* Upload Section */}
        <Card className="mb-6 bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Logo Variations
            </CardTitle>
            <CardDescription>
              Add new logo variations to your brand library
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-slate-500 transition-colors cursor-pointer"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-slate-400" />
              <p className="text-lg mb-2">Drop logo files here or click to browse</p>
              <p className="text-sm text-slate-400">Supports SVG, PNG, JPG, and WebP formats</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
              />
            </div>
            {isUploading && (
              <div className="mt-4">
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-slate-400 mt-2">Uploading... {uploadProgress.toFixed(0)}%</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Filters and Controls */}
        <Card className="mb-6 bg-slate-800 border-slate-700">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="flex flex-wrap gap-4 items-center">
                <Input
                  placeholder="Search logos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 bg-slate-700 border-slate-600"
                />
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-40 bg-slate-700 border-slate-600">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="primary">Primary</SelectItem>
                    <SelectItem value="secondary">Secondary</SelectItem>
                    <SelectItem value="icon">Icon</SelectItem>
                    <SelectItem value="wordmark">Wordmark</SelectItem>
                    <SelectItem value="symbol">Symbol</SelectItem>
                    <SelectItem value="alternate">Alternate</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterTheme} onValueChange={setFilterTheme}>
                  <SelectTrigger className="w-40 bg-slate-700 border-slate-600">
                    <SelectValue placeholder="Theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Themes</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="color">Color</SelectItem>
                    <SelectItem value="monochrome">Monochrome</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterUsage} onValueChange={setFilterUsage}>
                  <SelectTrigger className="w-40 bg-slate-700 border-slate-600">
                    <SelectValue placeholder="Usage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Usage</SelectItem>
                    <SelectItem value="web">Web</SelectItem>
                    <SelectItem value="print">Print</SelectItem>
                    <SelectItem value="mobile">Mobile</SelectItem>
                    <SelectItem value="social">Social</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logo Grid/List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredLogos.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-12 text-center">
              <Image className="h-12 w-12 mx-auto mb-4 text-slate-400" />
              <h3 className="text-lg font-medium mb-2">No logos found</h3>
              <p className="text-slate-400">Upload your first logo or adjust your filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className={viewMode === 'grid' 
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            : "space-y-4"
          }>
            {filteredLogos.map((logo: LogoVariation) => (
              <Card key={logo.id} className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors">
                <CardContent className="p-4">
                  {viewMode === 'grid' ? (
                    <div>
                      <div className="aspect-square bg-slate-700 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                        <img
                          src={logo.previewUrl}
                          alt={logo.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-medium truncate">{logo.name}</h3>
                        <div className="flex items-center gap-2">
                          <Badge className={getCategoryColor(logo.category)}>
                            {logo.category}
                          </Badge>
                          <span className="text-xs">{getThemeIcon(logo.theme)}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>{logo.format.toUpperCase()}</span>
                          <span>{formatFileSize(logo.fileSize)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedVariation(logo)}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigator.clipboard.writeText(logo.url)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            asChild
                          >
                            <a href={logo.url} download>
                              <Download className="h-3 w-3" />
                            </a>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Logo</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{logo.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteMutation.mutate(logo.id)}>
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-slate-700 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                        <img
                          src={logo.previewUrl}
                          alt={logo.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{logo.name}</h3>
                        <p className="text-sm text-slate-400 truncate">{logo.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getCategoryColor(logo.category)}>
                            {logo.category}
                          </Badge>
                          <span className="text-xs text-slate-400">
                            {logo.format.toUpperCase()} • {formatFileSize(logo.fileSize)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedVariation(logo)}
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigator.clipboard.writeText(logo.url)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          asChild
                        >
                          <a href={logo.url} download>
                            <Download className="h-3 w-3" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Logo Details Dialog */}
        {selectedVariation && (
          <Dialog open={!!selectedVariation} onOpenChange={() => setSelectedVariation(null)}>
            <DialogContent className="max-w-4xl bg-slate-800 border-slate-700">
              <DialogHeader>
                <DialogTitle>{selectedVariation.name}</DialogTitle>
                <DialogDescription>{selectedVariation.description}</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="aspect-square bg-slate-700 rounded-lg flex items-center justify-center overflow-hidden mb-4">
                    <img
                      src={selectedVariation.previewUrl}
                      alt={selectedVariation.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Button variant="outline" asChild>
                      <a href={selectedVariation.url} download>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigator.clipboard.writeText(selectedVariation.url)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy URL
                    </Button>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Category</Label>
                    <Badge className={getCategoryColor(selectedVariation.category)}>
                      {selectedVariation.category}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Theme</Label>
                    <p className="text-sm">{getThemeIcon(selectedVariation.theme)} {selectedVariation.theme}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Usage</Label>
                    <p className="text-sm capitalize">{selectedVariation.usage}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Format & Size</Label>
                    <p className="text-sm">{selectedVariation.format.toUpperCase()} • {formatFileSize(selectedVariation.fileSize)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Dimensions</Label>
                    <p className="text-sm">{selectedVariation.dimensions.width} × {selectedVariation.dimensions.height} px</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Tags</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedVariation.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Created</Label>
                    <p className="text-sm">{new Date(selectedVariation.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}