"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface IncomeSource {
  id: number
  name: string
  description: string
  isActive: boolean
}

const initialIncomeSources: IncomeSource[] = [
  {
    id: 1,
    name: "Lương chính",
    description: "Lương từ công ty ABC",
    isActive: true,
  },
  {
    id: 2,
    name: "Freelance",
    description: "Các dự án freelance web development",
    isActive: true,
  },
  {
    id: 3,
    name: "Đầu tư",
    description: "Cổ tức từ cổ phiếu và trái phiếu",
    isActive: true,
  },
  {
    id: 4,
    name: "Cho thuê",
    description: "Thu nhập từ cho thuê nhà",
    isActive: false,
  },
  // Thêm nhiều dòng dữ liệu mẫu để test scroll và paging
  ...Array.from({ length: 30 }, (_, i) => ({
    id: 100 + i,
    name: `Nguồn thu mẫu ${i + 1}`,
    description: `Mô tả nguồn thu mẫu ${i + 1}`,
    isActive: i % 2 === 0,
  })),
]

export default function IncomeSourcesPage() {
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>(initialIncomeSources)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSource, setEditingSource] = useState<IncomeSource | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
  })
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập tên nguồn thu",
        variant: "destructive",
      })
      return
    }
    if (!formData.description) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập mô tả nguồn thu",
        variant: "destructive",
      })
      return
    }

    const sourceData = {
      id: editingSource ? editingSource.id : Date.now(),
      name: formData.name,
      description: formData.description,
      isActive: formData.isActive,
    }

    if (editingSource) {
      setIncomeSources(incomeSources.map((source) => (source.id === editingSource.id ? sourceData : source)))
      toast({
        title: "Thành công",
        description: "Cập nhật nguồn thu thành công",
      })
    } else {
      setIncomeSources([...incomeSources, sourceData])
      toast({
        title: "Thành công",
        description: "Thêm nguồn thu thành công",
      })
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      isActive: true,
    })
    setEditingSource(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (source: IncomeSource) => {
    setEditingSource(source)
    setFormData({
      name: source.name,
      description: source.description,
      isActive: source.isActive,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setIncomeSources(incomeSources.filter((source) => source.id !== id))
    toast({
      title: "Thành công",
      description: "Xóa nguồn thu thành công",
    })
  }

  const toggleActive = (id: number) => {
    setIncomeSources(
      incomeSources.map((source) => (source.id === id ? { ...source, isActive: !source.isActive } : source)),
    )
    toast({
      title: "Thành công",
      description: "Cập nhật trạng thái thành công",
    })
  }

  // FILTER
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

  // Lọc nguồn thu theo trạng thái
  const filteredSources = incomeSources.filter(source => {
    if (statusFilter === 'active') return source.isActive
    if (statusFilter === 'inactive') return !source.isActive
    return true
  })

  // PHÂN TRANG
  const rowsPerPage = 5
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = Math.ceil(filteredSources.length / rowsPerPage)
  const paginatedSources = filteredSources.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)

  useEffect(() => {
    setCurrentPage(1)
  }, [incomeSources, statusFilter])

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý nguồn thu</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div>
          <h2 className="text-2xl font-bold">Nguồn thu</h2>
          <p className="text-lg font-bold text-green-700 bg-green-100 rounded px-3 py-2 inline-block mt-2 shadow-sm border border-green-200">
            Tổng nguồn thu: {filteredSources.length}
          </p>
          {/* Filter trạng thái nguồn thu */}
          <div className="flex items-center gap-2 mt-3">
            <Label htmlFor="statusFilter">Trạng thái</Label>
            <div className="w-48">
              <Select value={statusFilter} onValueChange={value => setStatusFilter(value as any)}>
                <SelectTrigger className="w-full bg-white border border-gray-300 rounded shadow-sm px-3 py-2 focus:ring-2 focus:ring-blue-200 text-base">
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="active">Đang hoạt động</SelectItem>
                  <SelectItem value="inactive">Không hoạt động</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Danh sách nguồn thu</CardTitle>
              <CardDescription>Quản lý tất cả các nguồn thu nhập của bạn</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => resetForm()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Thêm nguồn thu
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingSource ? "Sửa nguồn thu" : "Thêm nguồn thu mới"}</DialogTitle>
                  <DialogDescription>Nhập thông tin nguồn thu của bạn</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Tên nguồn thu *
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="col-span-3"
                        placeholder="Nhập tên nguồn thu"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="description" className="text-right">
                        Mô tả *
                      </Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="col-span-3"
                        placeholder="Mô tả nguồn thu"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="isActive" className="text-right">
                        Trạng thái
                      </Label>
                      <div className="col-span-3 flex items-center space-x-2">
                        <input
                          id="isActive"
                          type="checkbox"
                          checked={formData.isActive}
                          onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                          className="rounded"
                        />
                        <Label htmlFor="isActive">Đang hoạt động</Label>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Hủy
                    </Button>
                    <Button type="submit">{editingSource ? "Cập nhật" : "Thêm"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table className="[&_.table-row]:py-1 [&_.table-cell]:py-1 align-middle">
              <TableHeader>
                <TableRow>
                  <TableHead>Tên nguồn thu</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedSources.map((source) => (
                  <TableRow key={source.id}>
                    <TableCell className="font-medium">{source.name}</TableCell>
                    <TableCell>{source.description}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleActive(source.id)}
                        className={source.isActive ? "text-green-600" : "text-red-600"}
                      >
                        {source.isActive ? "Hoạt động" : "Không hoạt động"}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(source)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(source.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedSources.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-gray-400">Không có dữ liệu</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            {/* PHÂN TRANG */}
            {totalPages > 1 && (
              <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2 mt-2">
                <div className="text-sm text-gray-600 font-medium">
                  Trang {currentPage} / {totalPages} (Tổng: {filteredSources.length} dòng)
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                    Đầu
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    Trước
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <Button
                      key={i + 1}
                      size="sm"
                      variant={currentPage === i + 1 ? "default" : "outline"}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </Button>
                  ))}
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    Sau
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>
                    Cuối
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </SidebarInset>
  )
}
