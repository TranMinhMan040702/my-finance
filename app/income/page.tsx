"use client"

import React from "react"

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
  // Thêm nhiều dòng dữ liệu mẫu để test phân trang
  ...Array.from({ length: 30 }, (_, i) => ({
    id: 100 + i,
    amount: 1000000 + i * 100000,
    source: i % 2 === 0 ? "Lương chính" : "Freelance",
    wallet: i % 3 === 0 ? "MoMo" : "Vietcombank",
    date: `2024-02-${(i % 28 + 1).toString().padStart(2, '0')}`,
    description: `Thu nhập mẫu ${i + 1}`,
  })),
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

  // Format số tiền khi nhập
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "") // chỉ lấy số
    value = value.slice(0, 10) // giới hạn tối đa 10 chữ số
    if (value.startsWith("0") && value.length > 1) value = value.replace(/^0+/, "")
    setFormData({ ...formData, amount: value.replace(/\B(?=(\d{3})+(?!\d))/g, ".") })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Chuyển về số và kiểm tra số âm
    const amountNumber = Number(formData.amount.toString().replace(/\./g, ""))
    if (amountNumber <= 0 || isNaN(amountNumber)) {
      toast({
        title: "Lỗi",
        description: "Số tiền phải lớn hơn 0",
        variant: "destructive",
      })
      return
    }

    if (!formData.amount || !formData.source || !formData.wallet || !formData.date || !formData.description) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      })
      return
    }

    const incomeData = {
      id: editingIncome ? editingIncome.id : Date.now(),
      amount: amountNumber,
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

  // Lấy danh sách năm có trong dữ liệu
  const years = Array.from(new Set(incomes.map((e) => new Date(e.date).getFullYear()))).sort((a, b) => b - a)
  const [filter, setFilter] = useState({
    month: "",
    year: years.length > 0 ? years[0].toString() : "",
    source: ""
  })

  // Lọc thu nhập theo tháng, năm, nguồn thu
  const filteredIncomes = incomes.filter((income) => {
    const date = new Date(income.date)
    const monthMatch = filter.month && filter.month !== "all" ? date.getMonth() + 1 === Number(filter.month) : true
    const yearMatch = filter.year && filter.year !== "all" ? date.getFullYear() === Number(filter.year) : true
    const sourceMatch = filter.source && filter.source !== "all" ? income.source === filter.source : true
    return monthMatch && yearMatch && sourceMatch
  })

  // Tổng thu nhập sau filter
  const filteredTotalIncome = filteredIncomes.reduce((sum, income) => sum + income.amount, 0)

  // PHÂN TRANG
  const rowsPerPage = 10
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = Math.ceil(filteredIncomes.length / rowsPerPage)
  const paginatedIncomes = filteredIncomes.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)

  // Khi filter thay đổi, reset về trang 1
  React.useEffect(() => {
    setCurrentPage(1)
  }, [filter])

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
            <p className="text-lg font-bold text-green-700 bg-green-100 rounded px-3 py-2 inline-block mt-2 shadow-sm border border-green-200">
              Tổng thu nhập: {filteredTotalIncome.toLocaleString("vi-VN")} ₫
            </p>
          </div>
        </div>

        {/* Bộ lọc tháng/năm/nguồn thu */}
        <div className="flex gap-4 items-center mb-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Label htmlFor="month">Tháng</Label>
            <Select value={filter.month} onValueChange={value => setFilter({ ...filter, month: value })}>
              <SelectTrigger className="w-24 bg-white border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-200">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {[...Array(12)].map((_, i) => (
                  <SelectItem key={i+1} value={(i+1).toString()}>{i+1}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="year">Năm</Label>
            <Select value={filter.year} onValueChange={value => setFilter({ ...filter, year: value })}>
              <SelectTrigger className="w-28 bg-white border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-200">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="source">Nguồn thu</Label>
            <Select value={filter.source} onValueChange={value => setFilter({ ...filter, source: value })}>
              <SelectTrigger className="w-40 bg-white border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-200">
                <SelectValue placeholder="Tất cả" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {incomeSources.map((source) => (
                  <SelectItem key={source} value={source}>{source}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Danh sách thu nhập</CardTitle>
              <CardDescription>Quản lý tất cả các khoản thu nhập của bạn</CardDescription>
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
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9.]*"
                        value={formData.amount}
                        onChange={handleAmountChange}
                        className="col-span-3"
                        placeholder="Nhập số tiền"
                        min={0}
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
                    <Button type="submit">{editingIncome ? "Cập nhật" : "Thêm"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              <Table className="[&_.table-row]:py-1 [&_.table-cell]:py-1 align-middle">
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
                  {paginatedIncomes.map((income) => (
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
                  {paginatedIncomes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-400">Không có dữ liệu</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {/* PHÂN TRANG */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center gap-2 mt-2">
                <div className="text-sm text-gray-500">
                  Trang {currentPage} / {totalPages} (Tổng: {filteredIncomes.length} dòng)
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
