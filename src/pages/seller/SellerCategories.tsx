import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Tag, FolderTree, Plus, Pencil, Trash2, ChevronRight, ChevronDown, Search
} from "lucide-react";
import { TablePagination, usePagination } from "@/components/TablePagination";

// Tag data
const initialTags = [
  { id: 1, name: "Báo cáo tín dụng", source: "Đơn hàng", count: 12 },
  { id: 2, name: "Chỉ số thị trường", source: "Hồ sơ NCC", count: 8 },
  { id: 3, name: "Phân tích rủi ro", source: "Đơn hàng", count: 15 },
  { id: 4, name: "Chứng khoán", source: "Hồ sơ NCC", count: 6 },
  { id: 5, name: "Ngân hàng", source: "Đơn hàng", count: 20 },
  { id: 6, name: "Fintech", source: "Hồ sơ NCC", count: 4 },
  { id: 7, name: "SME Analytics", source: "Đơn hàng", count: 9 },
  { id: 8, name: "Real-time data", source: "Đơn hàng", count: 3 },
];

// Category tree data
const initialCategories = [
  {
    id: 1, name: "Tài chính - Ngân hàng", children: [
      { id: 11, name: "Tín dụng" },
      { id: 12, name: "Chứng khoán" },
      { id: 13, name: "Bảo hiểm" },
      { id: 14, name: "Thanh toán điện tử" },
    ]
  },
  {
    id: 2, name: "Y tế - Sức khỏe", children: [
      { id: 21, name: "Bệnh viện" },
      { id: 22, name: "Dược phẩm" },
      { id: 23, name: "Sức khỏe cộng đồng" },
    ]
  },
  {
    id: 3, name: "Bất động sản", children: [
      { id: 31, name: "Quy hoạch đô thị" },
      { id: 32, name: "Giá BĐS" },
      { id: 33, name: "Cho thuê" },
    ]
  },
  {
    id: 4, name: "Nông nghiệp", children: [
      { id: 41, name: "IoT nông nghiệp" },
      { id: 42, name: "Thời tiết - Khí hậu" },
    ]
  },
  {
    id: 5, name: "Giao thông - Logistics", children: [
      { id: 51, name: "Vận chuyển" },
      { id: 52, name: "Tuyến đường" },
    ]
  },
  {
    id: 6, name: "Thương mại điện tử", children: [
      { id: 61, name: "Hành vi người dùng" },
      { id: 62, name: "Giá sản phẩm" },
    ]
  },
];

const SellerCategories = () => {
  const [tags, setTags] = useState(initialTags);
  const [categories] = useState(initialCategories);
  const [expandedCats, setExpandedCats] = useState<number[]>([1]);
  const [showAddTag, setShowAddTag] = useState(false);
  const [showEditTag, setShowEditTag] = useState<typeof initialTags[0] | null>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddSubCategory, setShowAddSubCategory] = useState<number | null>(null);
  const [showEditCategory, setShowEditCategory] = useState<{ id: number; name: string; parentId?: number } | null>(null);
  const [newTagNames, setNewTagNames] = useState("");
  const [editTagName, setEditTagName] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [tagSearch, setTagSearch] = useState("");

  const toggleCategory = (id: number) => {
    setExpandedCats(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const filteredTags = tags.filter(t =>
    t.name.toLowerCase().includes(tagSearch.toLowerCase())
  );
  const { page, setPage, pageSize, setPageSize, total, totalPages, paged: pagedTags } = usePagination(filteredTags);


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Danh mục</h1>
        <p className="text-base text-muted-foreground mt-2">Quản lý tag và lĩnh vực dữ liệu</p>
      </div>

      <Tabs defaultValue="tags" className="w-full">
        <TabsList>
          <TabsTrigger value="tags" className="gap-2"><Tag className="w-4 h-4" /> Tag</TabsTrigger>
          <TabsTrigger value="categories" className="gap-2"><FolderTree className="w-4 h-4" /> Lĩnh vực</TabsTrigger>
        </TabsList>

        {/* Tags Tab */}
        <TabsContent value="tags" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Danh sách Tag</CardTitle>
                  <CardDescription>Tag đã tạo từ đơn hàng và hồ sơ nhà cung cấp</CardDescription>
                </div>
                <Button onClick={() => setShowAddTag(true)} className="gap-2">
                  <Plus className="w-4 h-4" /> Thêm tag
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Tìm tag..." className="pl-9 h-10" value={tagSearch} onChange={e => setTagSearch(e.target.value)} />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên tag</TableHead>
                    <TableHead>Nguồn</TableHead>
                    <TableHead>Số lần sử dụng</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedTags.map(tag => (
                    <TableRow key={tag.id}>
                      <TableCell>
                        <Badge variant="outline" className="text-sm">{tag.name}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{tag.source}</TableCell>
                      <TableCell className="text-sm">{tag.count}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => { setShowEditTag(tag); setEditTagName(tag.name); }}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-[hsl(var(--destructive))]" onClick={() => setTags(prev => prev.filter(t => t.id !== tag.id))}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination page={page} pageSize={pageSize} total={total} totalPages={totalPages} onPageChange={setPage} onPageSizeChange={setPageSize} className="px-0" />
            </CardContent>
          </Card>

        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Danh sách Lĩnh vực</CardTitle>
                  <CardDescription>Quản lý lĩnh vực và danh mục con theo cấu trúc cây</CardDescription>
                </div>
                <Button onClick={() => { setShowAddCategory(true); setNewCategoryName(""); }} className="gap-2">
                  <Plus className="w-4 h-4" /> Thêm lĩnh vực
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {categories.map(cat => {
                  const isExpanded = expandedCats.includes(cat.id);
                  return (
                    <div key={cat.id} className="border rounded-lg">
                      <div className="flex items-center justify-between p-3 hover:bg-muted/50 cursor-pointer" onClick={() => toggleCategory(cat.id)}>
                        <div className="flex items-center gap-2">
                          {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                          <FolderTree className="w-4 h-4 text-[hsl(var(--primary))]" />
                          <span className="font-medium text-foreground">{cat.name}</span>
                          <Badge variant="secondary" className="text-xs">{cat.children.length} danh mục</Badge>
                        </div>
                        <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => { setShowAddSubCategory(cat.id); setNewCategoryName(""); }}>
                            <Plus className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => { setShowEditCategory({ id: cat.id, name: cat.name }); setNewCategoryName(cat.name); }}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-[hsl(var(--destructive))]">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                      {isExpanded && cat.children.length > 0 && (
                        <div className="border-t bg-muted/30">
                          {cat.children.map(sub => (
                            <div key={sub.id} className="flex items-center justify-between px-10 py-2.5 hover:bg-muted/50">
                              <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                                <span className="text-sm text-foreground">{sub.name}</span>
                              </div>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => { setShowEditCategory({ id: sub.id, name: sub.name, parentId: cat.id }); setNewCategoryName(sub.name); }}>
                                  <Pencil className="w-3 h-3" />
                                </Button>
                                <Button variant="ghost" size="sm" className="h-6 px-1.5 text-[hsl(var(--destructive))]">
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Tag Dialog - supports multiple */}
      <Dialog open={showAddTag} onOpenChange={setShowAddTag}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm tag mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Tên tag (mỗi dòng 1 tag để tạo nhiều tag cùng lúc)</Label>
              <textarea
                className="mt-1 w-full min-h-[100px] rounded-md border bg-background px-3 py-2 text-sm"
                placeholder={"VD:\nTag 1\nTag 2\nTag 3"}
                value={newTagNames}
                onChange={e => setNewTagNames(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddTag(false); setNewTagNames(""); }}>Hủy</Button>
            <Button onClick={() => {
              const names = newTagNames.split("\n").map(n => n.trim()).filter(Boolean);
              const newTags = names.map((name, i) => ({
                id: Date.now() + i, name, source: "Thủ công", count: 0
              }));
              setTags(prev => [...prev, ...newTags]);
              setShowAddTag(false);
              setNewTagNames("");
            }}>Tạo tag</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Tag Dialog */}
      <Dialog open={!!showEditTag} onOpenChange={() => setShowEditTag(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sửa tag</DialogTitle>
          </DialogHeader>
          <div>
            <Label>Tên tag</Label>
            <Input className="mt-1" value={editTagName} onChange={e => setEditTagName(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditTag(null)}>Hủy</Button>
            <Button onClick={() => {
              if (showEditTag) {
                setTags(prev => prev.map(t => t.id === showEditTag.id ? { ...t, name: editTagName } : t));
                setShowEditTag(null);
              }
            }}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Category / SubCategory Dialog */}
      <Dialog open={showAddCategory || showAddSubCategory !== null} onOpenChange={() => { setShowAddCategory(false); setShowAddSubCategory(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{showAddSubCategory !== null ? "Thêm danh mục con" : "Thêm lĩnh vực"}</DialogTitle>
          </DialogHeader>
          <div>
            <Label>{showAddSubCategory !== null ? "Tên danh mục" : "Tên lĩnh vực"}</Label>
            <Input className="mt-1" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="Nhập tên..." />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddCategory(false); setShowAddSubCategory(null); }}>Hủy</Button>
            <Button onClick={() => { setShowAddCategory(false); setShowAddSubCategory(null); setNewCategoryName(""); }}>Tạo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={!!showEditCategory} onOpenChange={() => setShowEditCategory(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sửa {showEditCategory?.parentId ? "danh mục" : "lĩnh vực"}</DialogTitle>
          </DialogHeader>
          <div>
            <Label>Tên</Label>
            <Input className="mt-1" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditCategory(null)}>Hủy</Button>
            <Button onClick={() => setShowEditCategory(null)}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerCategories;
