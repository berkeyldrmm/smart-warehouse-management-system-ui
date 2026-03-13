export type Product = {
  id: string
  name: string
  category: string
  stock: number
  price: number
}

export type Warehouse = {
  id: string
  name: string
  city: string
  manager: string
}

export type ProductForm = Omit<Product, 'id'>

export type WarehouseForm = Omit<Warehouse, 'id'>

export type PaginatedData<T> = {
  Datas: T[]
  PageSize: number
  PageNumber: number
  TotalDatas: number
  TotalPage: number
  IsFirstPage: boolean
  IsLastPage: boolean
}

export type ApiResponse<T> = {
  data: T
}
