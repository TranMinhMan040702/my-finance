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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Income {
  id: number
  amount: number
  source: string
  wallet: string
  date: string
  description: string
}

const initialIncomes: Income[] = [
  {
    id: 1,
    amount: 15000000,
    source: "Lương chính",
    wallet: "Vietcombank",
    date: "2024-01-15",
    description: "Lương tháng 1",
  },
  {
    id: 2,
    amount: 3000000,
    source: "Freelance",
    wallet: "MoMo",
    date: "2024-01-20",
    description: "Dự án website",
  },
  {
    id: 3,
    amount: 500000,
    source: "Đầu tư",
    wallet: "Vietcombank",
    date: "2024-01-25",
    description: "Cổ tức",
  },
]

const incomeSources = ["Lương chính", "Freelance", "Đầu tư", "Thưởng", "Khác"]
const wallets = ["Vietcombank", "MoMo", "Tiền mặt", "BIDV", "Techcombank"]

export default function IncomePage() {
  const [incomes, setIncomes] = useState<Income[]>(initialIncomes)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingIncome, setEditingIncome] = useState<Income | null>(null)
  const [formData, setFormData] = useState({
    amount: "",
    source: "",
    wallet: "",
    date: "",
    description: "",
  })
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.amount || !formData.source || !formData.wallet || !formData.date) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      })
      return
    }

    const incomeData = {
      id: editingIncome ? editingIncome.id : Date.now(),
      amount: Number.parseFloat(formData.amount),
      source: formData.source,
      wallet: formData.wallet,
      date: formData.date,
      description: formData.description,
    }

    if (editingIncome) {
      setIncomes(incomes.map((income) => (income.id === editingIncome.id ? incomeData : income)))
      toast({
        title: "Thành công",
        description: "Cập nhật thu nhập thành công",
      })
    } else {
      setIncomes([...incomes, incomeData])
      toast({
        title: "Thành công",
        description: "Thêm thu nhập thành công",
      })
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      amount: "",
      source: "",
      wallet: "",
      date: "",
      description: "",
    })
    setEditingIncome(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (income: Income) => {
    setEditingIncome(income)
    setFormData({
      amount: income.amount.toString(),
      source: income.source,
      wallet: income.wallet,
      date: income.date,
      description: income.description,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setIncomes(incomes.filter((income) => income.id !== id))
    toast({
      title: "Thành công",
      description: "Xóa thu nhập thành công",
    })
  }

  const totalIncome = incomes.reduce((sum, income) => sum + income.amount, 0)

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý thu nhập</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Thu nhập</h2>
            <p className="text-muted-foreground">Tổng thu nhập: {totalIncome.toLocaleString("vi-VN")} ₫</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()}>
                <Plus className="h-4 w-4 mr-2" />
                Thêm thu nhập
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingIncome ? "Sửa thu nhập" : "Thêm thu nhập mới"}</DialogTitle>
                <DialogDescription>Nhập thông tin thu nhập của bạn</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="amount" className="text-right">
                      Số tiền *
                    </Label>
                    <Input
                      id="amount"
                      type="number"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="col-span-3"
                      placeholder="Nhập số tiền"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="source" className="text-right">
                      Nguồn thu *
                    </Label>
                    <Select
                      value={formData.source}
                      onValueChange={(value) => setFormData({ ...formData, source: value })}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Chọn nguồn thu" />
                      </SelectTrigger>
                      <SelectContent>
                        {incomeSources.map((source) => (
                          <SelectItem key={source} value={source}>
                            {source}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="wallet" className="text-right">
                      Ví *
                    </Label>
                    <Select
                      value={formData.wallet}
                      onValueChange={(value) => setFormData({ ...formData, wallet: value })}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Chọn ví" />
                      </SelectTrigger>
                      <SelectContent>
                        {wallets.map((wallet) => (
                          <SelectItem key={wallet} value={wallet}>
                            {wallet}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="date" className="text-right">
                      Ngày *
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="col-span-3"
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
                      placeholder="Mô tả chi tiết"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Hủy
                  </Button>
                  <Button type="submit">{editingIncome ? "Cập nhật" : "Thêm"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách thu nhập</CardTitle>
            <CardDescription>Quản lý tất cả các khoản thu nhập của bạn</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ngày</TableHead>
                  <TableHead>Số tiền</TableHead>
                  <TableHead>Nguồn thu</TableHead>
                  <TableHead>Ví</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incomes.map((income) => (
                  <TableRow key={income.id}>
                    <TableCell>{new Date(income.date).toLocaleDateString("vi-VN")}</TableCell>
                    <TableCell className="font-medium text-green-600">
                      +{income.amount.toLocaleString("vi-VN")} ₫
                    </TableCell>
                    <TableCell>{income.source}</TableCell>
                    <TableCell>{income.wallet}</TableCell>
                    <TableCell>{income.description}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(income)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(income.id)}>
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
