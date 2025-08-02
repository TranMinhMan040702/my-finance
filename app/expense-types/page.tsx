"use client"

import type React from "react"

import { useState } from "react"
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

interface ExpenseType {
  id: number
  name: string
  description: string
  isActive: boolean
}

const initialExpenseTypes: ExpenseType[] = [
  {
    id: 1,
    name: "Sinh hoạt phí",
    description: "Chi phí ăn uống, sinh hoạt hàng ngày",
    isActive: true,
  },
  {
    id: 2,
    name: "Công việc",
    description: "Chi phí liên quan đến công việc: xăng xe, gửi xe, cà phê",
    isActive: true,
  },
  {
    id: 3,
    name: "Quan hệ xã hội",
    description: "Chi phí gặp gỡ bạn bè, đồng nghiệp",
    isActive: true,
  },
  {
    id: 4,
    name: "Giải trí",
    description: "Xem phim, du lịch, mua sắm",
    isActive: true,
  },
  {
    id: 5,
    name: "Y tế",
    description: "Khám bệnh, mua thuốc, bảo hiểm y tế",
    isActive: true,
  },
  {
    id: 6,
    name: "Giáo dục",
    description: "Học tập, khóa học, sách vở",
    isActive: false,
  },
  // Thêm dữ liệu mẫu để test scroll
  ...Array.from({ length: 20 }, (_, i) => ({
    id: 7 + i,
    name: `Loại chi tiêu ${i + 7}`,
    description: `Mô tả loại chi tiêu ${i + 7}`,
    isActive: i % 2 === 0,
  })),
]

// Paging đơn giản: mỗi trang 10 record
const pageSize = 10

export default function ExpenseTypesPage() {
  const [expenseTypes, setExpenseTypes] = useState<ExpenseType[]>(initialExpenseTypes)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingType, setEditingType] = useState<ExpenseType | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isActive: true,
  })
  const [currentPage, setCurrentPage] = useState(1)
  const { toast } = useToast()

  const totalPages = Math.ceil(expenseTypes.length / pageSize)
  const pagedExpenseTypes = expenseTypes.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.description) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập đầy đủ tên và mô tả loại chi tiêu",
        variant: "destructive",
      })
      return
    }

    const typeData = {
      id: editingType ? editingType.id : Date.now(),
      name: formData.name,
      description: formData.description,
      isActive: formData.isActive,
    }

    if (editingType) {
      setExpenseTypes(expenseTypes.map((type) => (type.id === editingType.id ? typeData : type)))
      toast({
        title: "Thành công",
        description: "Cập nhật loại chi tiêu thành công",
      })
    } else {
      setExpenseTypes([...expenseTypes, typeData])
      toast({
        title: "Thành công",
        description: "Thêm loại chi tiêu thành công",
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
    setEditingType(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (type: ExpenseType) => {
    setEditingType(type)
    setFormData({
      name: type.name,
      description: type.description,
      isActive: type.isActive,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setExpenseTypes(expenseTypes.filter((type) => type.id !== id))
    toast({
      title: "Thành công",
      description: "Xóa loại chi tiêu thành công",
    })
  }

  const toggleActive = (id: number) => {
    setExpenseTypes(expenseTypes.map((type) => (type.id === id ? { ...type, isActive: !type.isActive } : type)))
    toast({
      title: "Thành công",
      description: "Cập nhật trạng thái thành công",
    })
  }

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý loại chi tiêu</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Loại chi tiêu</h2>
            <p className="text-muted-foreground">Phân loại chi tiêu theo mục đích sử dụng</p>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Danh sách loại chi tiêu</CardTitle>
              <CardDescription>Quản lý các loại chi tiêu của bạn</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => resetForm()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Thêm loại chi tiêu
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingType ? "Sửa loại chi tiêu" : "Thêm loại chi tiêu mới"}</DialogTitle>
                  <DialogDescription>Nhập thông tin loại chi tiêu</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Tên loại *
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="col-span-3"
                        placeholder="Nhập tên loại chi tiêu"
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
                        placeholder="Mô tả loại chi tiêu"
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
                    <Button type="submit">{editingType ? "Cập nhật" : "Thêm"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <div className="overflow-y-auto" style={{ maxHeight: '400px' }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên loại</TableHead>
                    <TableHead>Mô tả</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedExpenseTypes.map((type) => (
                    <TableRow key={type.id}>
                      <TableCell className="font-medium">{type.name}</TableCell>
                      <TableCell>{type.description}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleActive(type.id)}
                          className={type.isActive ? "text-green-600" : "text-red-600"}
                        >
                          {type.isActive ? "Hoạt động" : "Không hoạt động"}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(type)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(type.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {pagedExpenseTypes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-gray-400">Không có dữ liệu</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-gray-500">
                Trang {currentPage} / {totalPages || 1} (Tổng: {expenseTypes.length} dòng)
              </div>
              <div className="flex gap-2 items-center">
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>Đầu</Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Trước</Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={page === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className={page === currentPage ? "font-bold border-blue-500" : ""}
                  >
                    {page}
                  </Button>
                ))}
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0}>Sau</Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages || totalPages === 0}>Cuối</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </SidebarInset>
  )
}
