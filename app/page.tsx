"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { ArrowDownIcon, ArrowUpIcon, DollarSign, TrendingDown, TrendingUp, Wallet } from "lucide-react"

const monthlyData = [
  { month: "T1", income: 15000000, expense: 12000000 },
  { month: "T2", income: 18000000, expense: 13500000 },
  { month: "T3", income: 16000000, expense: 14000000 },
  { month: "T4", income: 20000000, expense: 15000000 },
  { month: "T5", income: 17000000, expense: 13000000 },
  { month: "T6", income: 19000000, expense: 16000000 },
]

const expenseByCategory = [
  { name: "Sinh hoạt phí", value: 8000000, color: "#8884d8" },
  { name: "Công việc", value: 3000000, color: "#82ca9d" },
  { name: "Quan hệ xã hội", value: 2000000, color: "#ffc658" },
  { name: "Giải trí", value: 1500000, color: "#ff7300" },
]

const walletData = [
  { name: "Vietcombank", balance: 25000000 },
  { name: "MoMo", balance: 5000000 },
  { name: "Tiền mặt", balance: 2000000 },
]

export default function Dashboard() {
  const totalIncome = monthlyData.reduce((sum, item) => sum + item.income, 0)
  const totalExpense = monthlyData.reduce((sum, item) => sum + item.expense, 0)
  const totalBalance = walletData.reduce((sum, wallet) => sum + wallet.balance, 0)
  const netIncome = totalIncome - totalExpense

  return (
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <h1 className="text-lg font-semibold">Dashboard</h1>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng thu nhập</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{totalIncome.toLocaleString("vi-VN")} ₫</div>
              <p className="text-xs text-muted-foreground">
                <ArrowUpIcon className="inline h-3 w-3 text-green-500" />
                +12% so với tháng trước
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng chi tiêu</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{totalExpense.toLocaleString("vi-VN")} ₫</div>
              <p className="text-xs text-muted-foreground">
                <ArrowDownIcon className="inline h-3 w-3 text-red-500" />
                -5% so với tháng trước
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Thu nhập ròng</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{netIncome.toLocaleString("vi-VN")} ₫</div>
              <p className="text-xs text-muted-foreground">
                <ArrowUpIcon className="inline h-3 w-3 text-green-500" />
                +18% so với tháng trước
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tổng số dư</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBalance.toLocaleString("vi-VN")} ₫</div>
              <p className="text-xs text-muted-foreground">Từ {walletData.length} ví</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Thu chi theo tháng</CardTitle>
              <CardDescription>Biểu đồ thu nhập và chi tiêu 6 tháng gần nhất</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(value) => `${Number(value).toLocaleString("vi-VN")} ₫`} />
                  <Bar dataKey="income" fill="#22c55e" name="Thu nhập" />
                  <Bar dataKey="expense" fill="#ef4444" name="Chi tiêu" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Chi tiêu theo danh mục</CardTitle>
              <CardDescription>Phân bổ chi tiêu theo từng loại</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expenseByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${Number(value).toLocaleString("vi-VN")} ₫`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Wallet Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Tổng quan ví</CardTitle>
            <CardDescription>Số dư hiện tại trong các ví</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {walletData.map((wallet) => (
                <div key={wallet.name} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{wallet.name}</p>
                    <p className="text-2xl font-bold">{wallet.balance.toLocaleString("vi-VN")} ₫</p>
                  </div>
                  <Wallet className="h-8 w-8 text-muted-foreground" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </SidebarInset>
  )
}
