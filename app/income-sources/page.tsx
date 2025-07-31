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

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý nguồn thu</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Nguồn thu</h2>
            <p className="text-muted-foreground">Quản lý các nguồn thu nhập của bạn</p>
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
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Mô tả
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="col-span-3"
                      placeholder="Mô tả nguồn thu"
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
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách nguồn thu</CardTitle>
            <CardDescription>Quản lý tất cả các nguồn thu nhập của bạn</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên nguồn thu</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incomeSources.map((source) => (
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
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </SidebarInset>
  )
}
