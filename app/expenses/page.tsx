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
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Expense {
  id: number
  amount: number
  type: string
  nature: string
  wallet: string
  date: string
  description: string
}

const initialExpenses: Expense[] = [
  {
    id: 1,
    amount: 2000000,
    type: "Sinh hoạt phí",
    nature: "Thiết yếu",
    wallet: "Vietcombank",
    date: "2024-01-10",
    description: "Tiền ăn uống tháng 1",
  },
  {
    id: 2,
    amount: 500000,
    type: "Giải trí",
    nature: "Không thiết yếu",
    wallet: "MoMo",
    date: "2024-01-15",
    description: "Xem phim, cafe",
  },
  {
    id: 3,
    amount: 1000000,
    type: "Công việc",
    nature: "Thiết yếu",
    wallet: "Vietcombank",
    date: "2024-01-20",
    description: "Xăng xe, gửi xe",
  },
]

const expenseTypes = ["Sinh hoạt phí", "Công việc", "Quan hệ xã hội", "Giải trí", "Y tế", "Giáo dục", "Khác"]
const expenseNatures = ["Thiết yếu", "Không thiết yếu", "Lãng phí"]
const wallets = ["Vietcombank", "MoMo", "Tiền mặt", "BIDV", "Techcombank"]

const getNatureBadgeColor = (nature: string) => {
  switch (nature) {
    case "Thiết yếu":
      return "bg-green-100 text-green-800"
    case "Không thiết yếu":
      return "bg-yellow-100 text-yellow-800"
    case "Lãng phí":
      return "bg-red-100 text-red-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [formData, setFormData] = useState({
    amount: "",
    type: "",
    nature: "",
    wallet: "",
    date: "",
    description: "",
  })
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.amount || !formData.type || !formData.nature || !formData.wallet || !formData.date) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      })
      return
    }

    const expenseData = {
      id: editingExpense ? editingExpense.id : Date.now(),
      amount: Number.parseFloat(formData.amount),
      type: formData.type,
      nature: formData.nature,
      wallet: formData.wallet,
      date: formData.date,
      description: formData.description,
    }

    if (editingExpense) {
      setExpenses(expenses.map((expense) => (expense.id === editingExpense.id ? expenseData : expense)))
      toast({
        title: "Thành công",
        description: "Cập nhật chi tiêu thành công",
      })
    } else {
      setExpenses([...expenses, expenseData])
      toast({
        title: "Thành công",
        description: "Thêm chi tiêu thành công",
      })
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      amount: "",
      type: "",
      nature: "",
      wallet: "",
      date: "",
      description: "",
    })
    setEditingExpense(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    setFormData({
      amount: expense.amount.toString(),
      type: expense.type,
      nature: expense.nature,
      wallet: expense.wallet,
      date: expense.date,
      description: expense.description,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setExpenses(expenses.filter((expense) => expense.id !== id))
    toast({
      title: "Thành công",
      description: "Xóa chi tiêu thành công",
    })
  }

  const totalExpense = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý chi tiêu</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Chi tiêu</h2>
            <p className="text-muted-foreground">Tổng chi tiêu: {totalExpense.toLocaleString("vi-VN")} ₫</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()}>
                <Plus className="h-4 w-4 mr-2" />
                Thêm chi tiêu
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingExpense ? "Sửa chi tiêu" : "Thêm chi tiêu mới"}</DialogTitle>
                <DialogDescription>Nhập thông tin chi tiêu của bạn</DialogDescription>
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
                    <Label htmlFor="type" className="text-right">
                      Loại chi tiêu *
                    </Label>
                    <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Chọn loại chi tiêu" />
                      </SelectTrigger>
                      <SelectContent>
                        {expenseTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="nature" className="text-right">
                      Tính chất *
                    </Label>
                    <Select
                      value={formData.nature}
                      onValueChange={(value) => setFormData({ ...formData, nature: value })}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Chọn tính chất" />
                      </SelectTrigger>
                      <SelectContent>
                        {expenseNatures.map((nature) => (
                          <SelectItem key={nature} value={nature}>
                            {nature}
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
                  <Button type="submit">{editingExpense ? "Cập nhật" : "Thêm"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách chi tiêu</CardTitle>
            <CardDescription>Quản lý tất cả các khoản chi tiêu của bạn</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ngày</TableHead>
                  <TableHead>Số tiền</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Tính chất</TableHead>
                  <TableHead>Ví</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell>{new Date(expense.date).toLocaleDateString("vi-VN")}</TableCell>
                    <TableCell className="font-medium text-red-600">
                      -{expense.amount.toLocaleString("vi-VN")} ₫
                    </TableCell>
                    <TableCell>{expense.type}</TableCell>
                    <TableCell>
                      <Badge className={getNatureBadgeColor(expense.nature)}>{expense.nature}</Badge>
                    </TableCell>
                    <TableCell>{expense.wallet}</TableCell>
                    <TableCell>{expense.description}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(expense)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(expense.id)}>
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
