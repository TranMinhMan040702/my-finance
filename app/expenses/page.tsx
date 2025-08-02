"use client"

import type React from "react"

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { startOfWeek, endOfWeek, isWithinInterval, addWeeks, format, parseISO, compareAsc } from 'date-fns'

interface Expense {
  id: number
  amount: number
  type: string
  nature: string
  wallet: string
  date: string
  description: string
}

const expenseTypes = [
  "Sinh hoạt phí",
  "Công việc",
  "Quan hệ xã hội",
  "Giải trí",
  "Y tế",
  "Giáo dục",
  "Khác"
]
const expenseNatures = ["Thiết yếu", "Không thiết yếu", "Lãng phí"]
const wallets = ["Vietcombank", "MoMo", "Tiền mặt", "BIDV", "Techcombank"]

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
  // Dữ liệu mẫu bổ sung để test paging
  ...Array.from({ length: 30 }, (_, i) => ({
    id: 4 + i,
    amount: 100000 + (i % 5) * 50000,
    type: expenseTypes[i % expenseTypes.length],
    nature: expenseNatures[i % expenseNatures.length],
    wallet: wallets[i % wallets.length],
    date: `2024-02-${(i % 28 + 1).toString().padStart(2, '0')}`,
    description: `Chi tiêu mẫu ${i + 1}`,
  })),
]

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
  const [filter, setFilter] = useState({
    from: "",
    to: "",
  })
  const { toast } = useToast()

  // Paging đơn giản: mỗi trang 10 record
  const pageSize = 10
  const [currentPage, setCurrentPage] = useState(1)

  // Lấy danh sách năm có trong dữ liệu
  const years = Array.from(new Set(expenses.map((e) => new Date(e.date).getFullYear()))).sort((a, b) => b - a)
  const [monthYearFilter, setMonthYearFilter] = useState({
    month: "",
    year: years.length > 0 ? years[0].toString() : "",
    type: "",
    nature: ""
  })

  // Thay filter tháng/năm bằng filter khoảng ngày
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>({ from: '', to: '' })

  // Reset về trang 1 khi filter đổi
  useEffect(() => {
    setCurrentPage(1)
  }, [monthYearFilter, dateRange])

  const formatAmountInput = (value: string) => {
    // Loại bỏ ký tự không phải số
    let cleaned = value.replace(/[^\d]/g, "")
    // Giới hạn 10 ký tự
    cleaned = cleaned.slice(0, 10)
    // Format có dấu chấm hàng nghìn
    return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.amount || !formData.type || !formData.nature || !formData.wallet || !formData.date || !formData.description) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc (bao gồm mô tả)",
        variant: "destructive",
      })
      return
    }

    // Xử lý amount: loại bỏ dấu chấm
    const amountNumber = Number.parseFloat(formData.amount.replace(/\./g, ""))
    if (!amountNumber || amountNumber <= 0) {
      toast({
        title: "Lỗi",
        description: "Số tiền phải lớn hơn 0",
        variant: "destructive",
      })
      return
    }

    const expenseData = {
      id: editingExpense ? editingExpense.id : Date.now(),
      amount: amountNumber,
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

  // Lọc chi tiêu theo khoảng ngày, loại, tính chất
  const filteredExpenses = expenses.filter((expense) => {
    // So sánh ngày theo yyyy-MM-dd để không bị lệch múi giờ
    const expenseDate = new Date(expense.date)
    const expenseDateStr = expenseDate.toISOString().slice(0, 10)
    let dateMatch = true
    if (dateRange.from) {
      dateMatch = dateMatch && (expenseDateStr >= dateRange.from)
    }
    if (dateRange.to) {
      dateMatch = dateMatch && (expenseDateStr <= dateRange.to)
    }
    const typeMatch = monthYearFilter.type ? expense.type === monthYearFilter.type : true
    const natureMatch = monthYearFilter.nature ? expense.nature === monthYearFilter.nature : true
    return dateMatch && typeMatch && natureMatch
  })

  const totalPages = Math.ceil(filteredExpenses.length / pageSize)
  const pagedExpenses = filteredExpenses.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  // Tổng chi tiêu gốc
  const totalExpense = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  // Tổng chi tiêu sau filter
  const filteredTotalExpense = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0)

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
            <div className="flex flex-col gap-2 mt-2">
              <div className="text-lg font-bold text-blue-700 bg-blue-100 rounded px-3 py-2 inline-block shadow-sm border border-blue-200">
                Tổng chi tiêu: <span className="text-2xl">{filteredTotalExpense.toLocaleString("vi-VN")} ₫</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bộ lọc khoảng ngày/loại/tính chất */}
        <div className="flex gap-4 items-center mb-2 flex-wrap">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 ">
              <Label htmlFor="from">Khoảng ngày</Label>
              <div className="bg-white border border-gray-300 rounded-lg px-2 py-1 shadow-sm flex">
                <div className="flex items-center gap-1">
                  <span className="text-gray-400"><svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
                  <Input
                    id="from"
                    type="date"
                    value={dateRange.from}
                    onChange={e => setDateRange(r => ({ ...r, from: e.target.value }))}
                    className="w-32 border-none focus:ring-0 p-0 bg-transparent"
                  />
                </div>
                <div className="mr-8 my-auto text-gray-400">-</div>
                <div className="flex items-center gap-1">
                  <span className="text-gray-400"><svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
                  <Input
                    id="to"
                    type="date"
                    value={dateRange.to}
                    onChange={e => setDateRange(r => ({ ...r, to: e.target.value }))}
                    className="w-32 border-none focus:ring-0 p-0 bg-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="type">Loại</Label>
            <Select value={monthYearFilter.type || 'all'} onValueChange={value => setMonthYearFilter({ ...monthYearFilter, type: value === 'all' ? '' : value })}>
              <SelectTrigger className="w-40 bg-white border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-200">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {expenseTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="nature">Tính chất</Label>
            <Select value={monthYearFilter.nature || 'all'} onValueChange={value => setMonthYearFilter({ ...monthYearFilter, nature: value === 'all' ? '' : value })}>
              <SelectTrigger className="w-40 bg-white border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-200">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {expenseNatures.map((nature) => (
                  <SelectItem key={nature} value={nature}>{nature}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Danh sách chi tiêu</CardTitle>
              <CardDescription>Quản lý tất cả các khoản chi tiêu của bạn</CardDescription>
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
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.amount}
                        onChange={(e) => {
                          const formatted = formatAmountInput(e.target.value)
                          setFormData({ ...formData, amount: formatted })
                        }}
                        className="col-span-3"
                        placeholder="Nhập số tiền"
                        maxLength={13} // 10 số + 3 dấu chấm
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
                        Mô tả *
                      </Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="col-span-3"
                        placeholder="Mô tả chi tiết"
                        required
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
          </CardHeader>
          <CardContent>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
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
                  {pagedExpenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>{new Date(expense.date).toLocaleDateString("vi-VN")}</TableCell>
                      <TableCell className="font-medium text-red-600">
                        -{expense.amount.toLocaleString("vi-VN")} ₫
                      </TableCell>
                      <TableCell>{expense.type}</TableCell>
                      <TableCell>
                        <Badge className={getNatureBadgeColor(expense.nature) + " pointer-events-none select-none"}>
                          {expense.nature}
                        </Badge>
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
                  {pagedExpenses.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-gray-400">Không có dữ liệu</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {/* Paging controls */}
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-gray-500">
                Trang {currentPage} / {totalPages || 1} (Tổng: {filteredExpenses.length} dòng)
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
