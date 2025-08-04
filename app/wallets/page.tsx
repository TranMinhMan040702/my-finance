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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Wallet, CreditCard, Smartphone } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface WalletData {
  id: number
  name: string
  type: string
  balance: number
  accountNumber?: string
  description: string
}

const initialWallets: WalletData[] = [
  {
    id: 1,
    name: "Vietcombank",
    type: "Ngân hàng",
    balance: 25000000,
    accountNumber: "1234567890",
    description: "Tài khoản lương chính",
  },
  {
    id: 2,
    name: "MoMo",
    type: "Ví điện tử",
    balance: 5000000,
    accountNumber: "0987654321",
    description: "Ví thanh toán hàng ngày",
  },
  {
    id: 3,
    name: "Tiền mặt",
    type: "Tiền mặt",
    balance: 2000000,
    description: "Tiền mặt trong ví",
  },
]

const walletTypes = ["Ngân hàng", "Ví điện tử", "Tiền mặt", "Thẻ tín dụng"]

const getWalletIcon = (type: string) => {
  switch (type) {
    case "Ngân hàng":
      return <CreditCard className="h-8 w-8" />
    case "Ví điện tử":
      return <Smartphone className="h-8 w-8" />
    case "Tiền mặt":
      return <Wallet className="h-8 w-8" />
    default:
      return <Wallet className="h-8 w-8" />
  }
}

const getTypeBadgeColor = (type: string) => {
  switch (type) {
    case "Ngân hàng":
      return "bg-blue-100 text-blue-800"
    case "Ví điện tử":
      return "bg-green-100 text-green-800"
    case "Tiền mặt":
      return "bg-yellow-100 text-yellow-800"
    case "Thẻ tín dụng":
      return "bg-purple-100 text-purple-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

const formatBalanceInput = (value: string) => {
  // Loại bỏ ký tự không phải số
  let cleaned = value.replace(/[^\d]/g, "")
  // Giới hạn 10 ký tự số
  cleaned = cleaned.slice(0, 10)
  // Format có dấu chấm hàng nghìn
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

export default function WalletsPage() {
  const [wallets, setWallets] = useState<WalletData[]>(initialWallets)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingWallet, setEditingWallet] = useState<WalletData | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    balance: "",
    accountNumber: "",
    description: "",
  })
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.type || !formData.balance) {
      toast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin bắt buộc",
        variant: "destructive",
      })
      return
    }

    // Xử lý balance: loại bỏ dấu chấm
    const balanceNumber = Number.parseFloat(formData.balance.replace(/\./g, ""))
    if (isNaN(balanceNumber) || balanceNumber < 0) {
      toast({
        title: "Lỗi",
        description: "Số dư phải là số không âm",
        variant: "destructive",
      })
      return
    }

    const walletData = {
      id: editingWallet ? editingWallet.id : Date.now(),
      name: formData.name,
      type: formData.type,
      balance: balanceNumber,
      accountNumber: formData.accountNumber,
      description: formData.description,
    }

    if (editingWallet) {
      setWallets(wallets.map((wallet) => (wallet.id === editingWallet.id ? walletData : wallet)))
      toast({
        title: "Thành công",
        description: "Cập nhật ví thành công",
      })
    } else {
      setWallets([...wallets, walletData])
      toast({
        title: "Thành công",
        description: "Thêm ví thành công",
      })
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: "",
      type: "",
      balance: "",
      accountNumber: "",
      description: "",
    })
    setEditingWallet(null)
    setIsDialogOpen(false)
  }

  const handleEdit = (wallet: WalletData) => {
    setEditingWallet(wallet)
    setFormData({
      name: wallet.name,
      type: wallet.type,
      balance: wallet.balance.toString(),
      accountNumber: wallet.accountNumber || "",
      description: wallet.description,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setWallets(wallets.filter((wallet) => wallet.id !== id))
    toast({
      title: "Thành công",
      description: "Xóa ví thành công",
    })
  }

  const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0)

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Quản lý ví</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Ví của tôi</h2>
            <p className="text-muted-foreground">Tổng số dư: {totalBalance.toLocaleString("vi-VN")} ₫</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()}>
                <Plus className="h-4 w-4 mr-2" />
                Thêm ví
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingWallet ? "Sửa ví" : "Thêm ví mới"}</DialogTitle>
                <DialogDescription>Nhập thông tin ví của bạn</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Tên ví *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="col-span-3"
                      placeholder="Nhập tên ví"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">
                      Loại ví *
                    </Label>
                    <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Chọn loại ví" />
                      </SelectTrigger>
                      <SelectContent>
                        {walletTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="balance" className="text-right">
                      Số dư *
                    </Label>
                    <Input
                      id="balance"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.balance}
                      onChange={(e) => {
                        const formatted = formatBalanceInput(e.target.value)
                        setFormData({ ...formData, balance: formatted })
                      }}
                      className="col-span-3"
                      placeholder="Nhập số dư hiện tại"
                      maxLength={13} // 10 số + 3 dấu chấm
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="accountNumber" className="text-right">
                      Số tài khoản
                    </Label>
                    <Input
                      id="accountNumber"
                      value={formData.accountNumber}
                      onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                      className="col-span-3"
                      placeholder="Số tài khoản (nếu có)"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Mô tả
                    </Label>
                    <Input
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="col-span-3"
                      placeholder="Mô tả ví"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Hủy
                  </Button>
                  <Button type="submit">{editingWallet ? "Cập nhật" : "Thêm"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {wallets.map((wallet) => (
            <Card key={wallet.id} className="relative">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                  {getWalletIcon(wallet.type)}
                  <div>
                    <CardTitle className="text-lg">{wallet.name}</CardTitle>
                    <Badge className={getTypeBadgeColor(wallet.type)}>{wallet.type}</Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(wallet)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(wallet.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">{wallet.balance.toLocaleString("vi-VN")} ₫</div>
                {wallet.accountNumber && (
                  <p className="text-sm text-muted-foreground mb-1">STK: {wallet.accountNumber}</p>
                )}
                <p className="text-sm text-muted-foreground">{wallet.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {wallets.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Chưa có ví nào</h3>
              <p className="text-muted-foreground text-center mb-4">
                Thêm ví đầu tiên để bắt đầu quản lý tài chính của bạn
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Thêm ví đầu tiên
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </SidebarInset>
  )
}
