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

interface ExpenseNature {
  id: number
  name: string
  description: string
}

const initialExpenseNatures: ExpenseNature[] = [
  {
    id: 1,
    name: "Thiết yếu",
    description: "Chi tiêu cần thiết cho cuộc sống hàng ngày",
  },
  {
    id: 2,
    name: "Không thiết yếu",
    description: "Chi tiêu có thể cắt giảm nếu cần",
  },
  {
    id: 3,
    name: "Lãng phí",
    description: "Chi tiêu không cần thiết, nên tránh",
  },
]

export default function ExpenseNaturePage() {
  const [expenseNatures, setExpenseNatures] = useState<ExpenseNature[]>(initialExpenseNatures)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingNature, setEditingNature] = useState<ExpenseNature | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  })
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.description) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập đầy đủ tên và mô tả tính chất chi tiêu",
        variant: "destructive",
      })
      return
    }

    const natureData = {
      id: editingNature ? editingNature.id : Date.now(),
      name: formData.name,
      description: formData.description,
    }

    if (editingNature) {
      setExpenseNatures(expenseNatures.map((nature) => (nature.id === editingNature.id ? natureData : nature)))
      toast({
        title: "Thành công",
        description: "Cập nhật tính chất chi tiêu thành công",
      })
    } else {
      setExpenseNatures([...expenseNatures, natureData])
      toast({
        title: "Thành công",
        description: "Thêm tính chất chi tiêu thành công",
      })
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
    })
    setEditingNature(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (nature: ExpenseNature) => {
    setEditingNature(nature)
    setFormData({
      name: nature.name,
      description: nature.description,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setExpenseNatures(expenseNatures.filter((nature) => nature.id !== id))
    toast({
      title: "Thành công",
      description: "Xóa tính chất chi tiêu thành công",
    })
  }

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý tính chất chi tiêu</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Tính chất chi tiêu</h2>
            <p className="text-muted-foreground">Phân loại chi tiêu theo mức độ cần thiết</p>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Danh sách tính chất chi tiêu</CardTitle>
              <CardDescription>Quản lý các tính chất chi tiêu của bạn</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => resetForm()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Thêm tính chất
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingNature ? "Sửa tính chất chi tiêu" : "Thêm tính chất chi tiêu mới"}</DialogTitle>
                  <DialogDescription>Nhập thông tin tính chất chi tiêu</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Tên tính chất *
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="col-span-3"
                        placeholder="Nhập tên tính chất"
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
                        placeholder="Mô tả tính chất chi tiêu"
                        required
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Hủy
                    </Button>
                    <Button type="submit">{editingNature ? "Cập nhật" : "Thêm"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên tính chất</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenseNatures.map((nature) => (
                  <TableRow key={nature.id}>
                    <TableCell className="font-medium">{nature.name}</TableCell>
                    <TableCell>{nature.description}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(nature)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(nature.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </SidebarInset>
  )
}
