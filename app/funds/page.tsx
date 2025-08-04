"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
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
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Target, AlertCircle, PiggyBank } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Fund {
  id: number
  name: string
  type: string
  targetAmount: number
  currentAmount: number
  description: string
  deadline?: string
}

const initialFunds: Fund[] = [
  {
    id: 1,
    name: "Quỹ khẩn cấp",
    type: "Emergency",
    targetAmount: 50000000,
    currentAmount: 30000000,
    description: "Quỹ dự phòng cho các tình huống khẩn cấp",
  },
  {
    id: 2,
    name: "Quỹ hàng ngày",
    type: "Daily",
    targetAmount: 10000000,
    currentAmount: 8500000,
    description: "Quỹ chi tiêu hàng ngày",
  },
  {
    id: 3,
    name: "Mua xe máy",
    type: "Sinking",
    targetAmount: 80000000,
    currentAmount: 25000000,
    description: "Tiết kiệm để mua xe máy mới",
    deadline: "2024-12-31",
  },
  {
    id: 4,
    name: "Du lịch hè",
    type: "Sinking",
    targetAmount: 15000000,
    currentAmount: 12000000,
    description: "Quỹ cho chuyến du lịch hè",
    deadline: "2024-06-30",
  },
]

const fundTypes = [
  { value: "Daily", label: "Daily - Hàng ngày", icon: PiggyBank },
  { value: "Emergency", label: "Emergency - Khẩn cấp", icon: AlertCircle },
  { value: "Sinking", label: "Sinking - Mục tiêu", icon: Target },
]

const getFundTypeInfo = (type: string) => {
  const fundType = fundTypes.find((ft) => ft.value === type)
  return fundType || { value: type, label: type, icon: PiggyBank }
}

const getProgressColor = (percentage: number) => {
  if (percentage >= 100) return "bg-green-500"
  if (percentage >= 75) return "bg-blue-500"
  if (percentage >= 50) return "bg-yellow-500"
  return "bg-red-500"
}

const formatAmountInput = (value: string) => {
  // Loại bỏ ký tự không phải số
  let cleaned = value.replace(/[^\d]/g, "")
  // Giới hạn 10 ký tự số
  cleaned = cleaned.slice(0, 10)
  // Format có dấu chấm hàng nghìn
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

export default function FundsPage() {
  const [funds, setFunds] = useState<Fund[]>(initialFunds)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingFund, setEditingFund] = useState<Fund | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    type: "Daily",
    targetAmount: "",
    currentAmount: "",
    description: "",
    deadline: "",
  })
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.targetAmount || !formData.currentAmount) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      })
      return
    }

    // Xử lý số: loại bỏ dấu chấm
    const targetAmountNumber = Number.parseFloat(formData.targetAmount.replace(/\./g, ""))
    const currentAmountNumber = Number.parseFloat(formData.currentAmount.replace(/\./g, ""))
    if (isNaN(targetAmountNumber) || targetAmountNumber < 0 || isNaN(currentAmountNumber) || currentAmountNumber < 0) {
      toast({
        title: "Lỗi",
        description: "Mục tiêu và số tiền hiện tại phải là số không âm",
        variant: "destructive",
      })
      return
    }

    const fundData = {
      id: editingFund ? editingFund.id : Date.now(),
      name: formData.name,
      type: formData.type,
      targetAmount: targetAmountNumber,
      currentAmount: currentAmountNumber,
      description: formData.description,
      deadline: formData.deadline || undefined,
    }

    if (editingFund) {
      setFunds(funds.map((fund) => (fund.id === editingFund.id ? fundData : fund)))
      toast({
        title: "Thành công",
        description: "Cập nhật quỹ thành công",
      })
    } else {
      setFunds([...funds, fundData])
      toast({
        title: "Thành công",
        description: "Thêm quỹ thành công",
      })
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: "",
      type: "Daily",
      targetAmount: "",
      currentAmount: "",
      description: "",
      deadline: "",
    })
    setEditingFund(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (fund: Fund) => {
    setEditingFund(fund)
    setFormData({
      name: fund.name,
      type: fund.type,
      targetAmount: fund.targetAmount.toString(),
      currentAmount: fund.currentAmount.toString(),
      description: fund.description,
      deadline: fund.deadline || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setFunds(funds.filter((fund) => fund.id !== id))
    toast({
      title: "Thành công",
      description: "Xóa quỹ thành công",
    })
  }

  const totalFunds = funds.reduce((sum, fund) => sum + fund.currentAmount, 0)

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý quỹ</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Quỹ của tôi</h2>
            <p className="text-muted-foreground">Tổng giá trị quỹ: {totalFunds.toLocaleString("vi-VN")} ₫</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()}>
                <Plus className="h-4 w-4 mr-2" />
                Thêm quỹ
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingFund ? "Sửa quỹ" : "Thêm quỹ mới"}</DialogTitle>
                <DialogDescription>Nhập thông tin quỹ của bạn</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Tên quỹ *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="col-span-3"
                      placeholder="Nhập tên quỹ"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">
                      Loại quỹ *
                    </Label>
                    <div className="col-span-3">
                      <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                        <SelectTrigger className="w-full bg-white border border-gray-300 rounded shadow-sm focus:ring-2 focus:ring-blue-200">
                          <SelectValue placeholder="Chọn loại quỹ" />
                        </SelectTrigger>
                        <SelectContent>
                          {fundTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value} className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-2">
                                <type.icon className="h-4 w-4" />
                                {type.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="targetAmount" className="text-right">
                      Mục tiêu *
                    </Label>
                    <Input
                      id="targetAmount"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.targetAmount}
                      onChange={(e) => {
                        const formatted = formatAmountInput(e.target.value)
                        setFormData({ ...formData, targetAmount: formatted })
                      }}
                      className="col-span-3"
                      placeholder="Số tiền mục tiêu"
                      maxLength={13} // 10 số + 3 dấu chấm
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="currentAmount" className="text-right">
                      Hiện tại *
                    </Label>
                    <Input
                      id="currentAmount"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.currentAmount}
                      onChange={(e) => {
                        const formatted = formatAmountInput(e.target.value)
                        setFormData({ ...formData, currentAmount: formatted })
                      }}
                      className="col-span-3"
                      placeholder="Số tiền hiện có"
                      maxLength={13}
                    />
                  </div>
                  {formData.type === "Sinking" && (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="deadline" className="text-right">
                        Hạn chót
                      </Label>
                      <Input
                        id="deadline"
                        type="date"
                        value={formData.deadline}
                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                        className="col-span-3"
                      />
                    </div>
                  )}
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Mô tả
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="col-span-3"
                      placeholder="Mô tả quỹ"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Hủy
                  </Button>
                  <Button type="submit">{editingFund ? "Cập nhật" : "Thêm"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {funds.map((fund) => {
            const percentage = (fund.currentAmount / fund.targetAmount) * 100
            const fundTypeInfo = getFundTypeInfo(fund.type)
            const IconComponent = fundTypeInfo.icon

            return (
              <Card key={fund.id} className="relative">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-2">
                    <IconComponent className="h-5 w-5" />
                    <div>
                      <CardTitle className="text-lg">{fund.name}</CardTitle>
                      <Badge variant="outline">{fund.type}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(fund)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(fund.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Tiến độ</span>
                      <span className="font-medium">{percentage.toFixed(1)}%</span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{fund.currentAmount.toLocaleString("vi-VN")} ₫</span>
                      <span>{fund.targetAmount.toLocaleString("vi-VN")} ₫</span>
                    </div>
                    {fund.deadline && (
                      <div className="text-sm text-muted-foreground">
                        Hạn chót: {new Date(fund.deadline).toLocaleDateString("vi-VN")}
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground">{fund.description}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {funds.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <PiggyBank className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Chưa có quỹ nào</h3>
              <p className="text-muted-foreground text-center mb-4">
                Tạo quỹ đầu tiên để bắt đầu quản lý tài chính hiệu quả
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Tạo quỹ đầu tiên
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </SidebarInset>
  )
}
