import { apiClient } from './apiClient'
import {
  type ApiResponse,
  type PaginatedData,
  type Product,
  type ProductForm,
  type Warehouse,
  type WarehouseForm,
} from '../types/warehouse'

type ProductUserDto = {
  id: string
  name: string
  description?: string
  price: number
}

type WarehouseDto = {
  id: string
  name: string
  location?: string
  city?: string
}

type WarehouseProductsPagedDto = {
  datas?: unknown[]
  pageSize?: number
  pageNumber?: number
  totalDatas?: number
  totalPage?: number
  isFirstPage?: boolean
  isLastPage?: boolean
}

const paginate = <T,>(items: T[], pageNumber: number, pageSize: number): PaginatedData<T> => {
  const safePageSize = pageSize > 0 ? pageSize : 5
  const totalDatas = items.length
  const totalPage = Math.max(1, Math.ceil(totalDatas / safePageSize))
  const safePageNumber = Math.min(Math.max(pageNumber, 1), totalPage)
  const startIndex = (safePageNumber - 1) * safePageSize

  return {
    Datas: items.slice(startIndex, startIndex + safePageSize),
    PageSize: safePageSize,
    PageNumber: safePageNumber,
    TotalDatas: totalDatas,
    TotalPage: totalPage,
    IsFirstPage: safePageNumber === 1,
    IsLastPage: safePageNumber === totalPage,
  }
}

const mapWarehouse = (dto: WarehouseDto): Warehouse => ({
  id: dto.id,
  name: dto.name,
  city: dto.location ?? dto.city ?? '-',
})

const parseNumber = (value: unknown, fallback: number) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string') {
    const numeric = Number(value)
    if (Number.isFinite(numeric)) {
      return numeric
    }
  }

  return fallback
}

const mapProduct = (raw: unknown): Product => {
  const dto = raw as {
    id?: string
    productId?: string
    name?: string
    productName?: string
    description?: string
    category?: string
    price?: number | string
    stock?: number | string
    quantity?: number | string
  }

  return {
    id: dto.id ?? dto.productId ?? '',
    name: dto.name ?? dto.productName ?? '-',
    category: dto.category ?? dto.description ?? 'Genel',
    stock: parseNumber(dto.stock ?? dto.quantity, 0),
    price: parseNumber(dto.price, 0),
  }
}

const filterProducts = (
  products: Product[],
  searchQuery?: string,
  minPrice?: number,
  maxPrice?: number,
) => {
  const normalizedSearch = searchQuery?.trim().toLowerCase() ?? ''

  return products.filter((product) => {
    const matchesSearch =
      !normalizedSearch ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.category.toLowerCase().includes(normalizedSearch)
    const matchesMin = minPrice === undefined ? true : product.price >= minPrice
    const matchesMax = maxPrice === undefined ? true : product.price <= maxPrice

    return matchesSearch && matchesMin && matchesMax
  })
}

const loadAllCompanyProducts = async (): Promise<Product[]> => {
  const response = await apiClient.get<ProductUserDto[]>('/api/product/user/all')
  return response.map((dto) => ({
    id: dto.id,
    name: dto.name,
    category: dto.description ?? 'Genel',
    stock: 0,
    price: dto.price,
  }))
}

export const warehouseApi = {
  async getExistingProducts(): Promise<Product[]> {
    return loadAllCompanyProducts()
  },

  async getCompanyProducts(params: {
    pageNumber: number
    pageSize: number
    searchQuery?: string
    minPrice?: number
    maxPrice?: number
  }): Promise<ApiResponse<PaginatedData<Product>>> {
    const allProducts = await loadAllCompanyProducts()
    const filtered = filterProducts(
      allProducts,
      params.searchQuery,
      params.minPrice,
      params.maxPrice,
    )

    return {
      data: paginate(filtered, params.pageNumber, params.pageSize),
    }
  },

  async getWarehouses(): Promise<Warehouse[]> {
    const response = await apiClient.get<WarehouseDto[]>('/api/warehouse')
    return response.map(mapWarehouse)
  },

  async updateWarehouse(payload: Warehouse): Promise<Warehouse> {
    await apiClient.post<boolean>(`/api/warehouse/update/${payload.id}`, {
      name: payload.name,
      location: payload.city,
    })

    return payload
  },

  async addWarehouse(payload: WarehouseForm): Promise<Warehouse> {
    await apiClient.post<boolean>('/api/warehouse', {
      name: payload.name,
      location: payload.city,
    })

    const refreshed = await apiClient.get<WarehouseDto[]>('/api/warehouse')
    const mapped = refreshed.map(mapWarehouse)
    const matched = mapped.find(
      (warehouse) => warehouse.name === payload.name && warehouse.city === payload.city,
    )

    if (!matched) {
      throw new Error('Depo olusturuldu ancak yeni kayit listede bulunamadi.')
    }

    return matched
  },

  async getWarehouseProducts(params: {
    warehouseId: string
    pageNumber: number
    pageSize: number
    searchQuery?: string
    minPrice?: number
    maxPrice?: number
  }): Promise<ApiResponse<PaginatedData<Product>>> {
    const detail = await apiClient.get<WarehouseProductsPagedDto>(
      `/api/product/user/warehouse/${params.warehouseId}?PageNumber=${params.pageNumber}&PageSize=${params.pageSize}`,
    )
    const warehouseProducts = (detail.datas ?? []).map(mapProduct).filter((product) => product.id)

    const filtered = filterProducts(
      warehouseProducts,
      params.searchQuery,
      params.minPrice,
      params.maxPrice,
    )

    const currentPageSize = detail.pageSize ?? params.pageSize
    const currentPageNumber = detail.pageNumber ?? params.pageNumber
    const currentTotalDatas = detail.totalDatas ?? filtered.length
    const currentTotalPage =
      detail.totalPage ?? Math.max(1, Math.ceil(currentTotalDatas / Math.max(currentPageSize, 1)))

    return {
      data: {
        Datas: filtered,
        PageSize: currentPageSize,
        PageNumber: currentPageNumber,
        TotalDatas: currentTotalDatas,
        TotalPage: currentTotalPage,
        IsFirstPage: detail.isFirstPage ?? currentPageNumber === 1,
        IsLastPage: detail.isLastPage ?? currentPageNumber >= currentTotalPage,
      },
    }
  },

  async addWarehouseProduct(_warehouseId: string, payload: ProductForm): Promise<Product> {
    const createResult = await apiClient.post<boolean>('/api/product/user', {
      name: payload.name,
      description: payload.category,
      price: payload.price,
    })

    if (!createResult) {
      throw new Error('Urun envantere eklenemedi.')
    }

    const refreshed = await loadAllCompanyProducts()
    const matched = refreshed.find((product) => product.name === payload.name)

    return (
      matched ?? {
        id: '',
        name: payload.name,
        category: payload.category,
        stock: 0,
        price: payload.price,
      }
    )
  },

  async addExistingProductToWarehouse(
    warehouseId: string,
    productId: string,
    stock: number,
  ): Promise<Product> {
    const result = await apiClient.post<boolean>(
      `/api/product/user/warehouse/add/${productId}`,
      {
        warehouseId,
        quantity: Math.max(1, Math.floor(stock)),
      },
    )

    if (!result) {
      throw new Error('Urun depoya eklenemedi.')
    }

    const companyProducts = await loadAllCompanyProducts()
    const existing = companyProducts.find((product) => product.id === productId)
    if (!existing) {
      return {
        id: productId,
        name: 'Urun',
        category: 'Genel',
        stock,
        price: 0,
      }
    }

    return {
      ...existing,
      stock: Math.max(1, Math.floor(stock)),
    }
  },

  async updateWarehouseProduct(warehouseId: string, payload: Product): Promise<Product> {
    const updated = await apiClient.post<boolean>(`/api/product/user/update/${payload.id}`, {
      name: payload.name,
      description: payload.category,
      price: payload.price,
    })

    if (!updated) {
      throw new Error('Urun guncellenemedi.')
    }

    const detail = await apiClient.get<WarehouseProductsPagedDto>(
      `/api/product/user/warehouse/${warehouseId}?PageNumber=1&PageSize=1000`,
    )
    const current = (detail.datas ?? []).map(mapProduct).find((product) => product.id === payload.id)
    if (!current) {
      return payload
    }

    const quantityToDecrease = current.stock - payload.stock
    if (quantityToDecrease > 0) {
      const decreased = await apiClient.post<boolean>(
        `/api/product/user/warehouse/decrease-stock/${payload.id}`,
        {
          warehouseId,
          quantity: Math.max(1, Math.floor(quantityToDecrease)),
        },
      )

      if (!decreased) {
        throw new Error('Stok dusurme islemi basarisiz oldu.')
      }
    }

    return payload
  },

  async deleteWarehouseProduct(warehouseId: string, productId: string): Promise<void> {
    const result = await apiClient.post<boolean>(
      `/api/product/user/warehouse/remove/${productId}/${warehouseId}`,
    )

    if (!result) {
      throw new Error('Urun depodan kaldirilamadi.')
    }
  },

  async deleteWarehouseProducts(warehouseId: string, productIds: string[]): Promise<void> {
    await Promise.all(
      productIds.map((productId) =>
        apiClient.post<boolean>(`/api/product/user/warehouse/remove/${productId}/${warehouseId}`),
      ),
    )
  },

  async reduceWarehouseProductStock(
    warehouseId: string,
    productId: string,
    quantity: number,
  ): Promise<void> {
    const result = await apiClient.post<boolean>(`/api/product/user/warehouse/decrease-stock/${productId}`, {
      warehouseId,
      quantity: Math.max(1, Math.floor(quantity)),
    })

    if (!result) {
      throw new Error('Stok dusurme islemi basarisiz oldu.')
    }
  },
}
