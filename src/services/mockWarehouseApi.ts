import {
  type ApiResponse,
  type PaginatedData,
  type Product,
  type ProductForm,
  type Warehouse,
} from '../types/warehouse'

const warehouseCatalog: Warehouse[] = [
  { id: 'w-01', name: 'Merkez Depo', city: 'Istanbul', manager: 'Aylin Demir' },
  { id: 'w-02', name: 'Ankara Sevkiyat Deposu', city: 'Ankara', manager: 'Efe Koc' },
  { id: 'w-03', name: 'Izmir Yedek Parca Deposu', city: 'Izmir', manager: 'Mert Can' },
]

const productsByWarehouse: Record<string, Product[]> = {
  'w-01': [
    { id: 'p-101', name: 'Barkod Yazici', category: 'Donanim', stock: 12, price: 4200 },
    { id: 'p-102', name: 'RFID Etiket', category: 'Sarf', stock: 850, price: 9.5 },
    { id: 'p-103', name: 'Forklift Lastigi', category: 'Bakim', stock: 18, price: 1850 },
    { id: 'p-104', name: 'Palet Sensordu', category: 'Donanim', stock: 31, price: 675 },
    { id: 'p-105', name: 'El Terminali', category: 'Donanim', stock: 24, price: 5600 },
    { id: 'p-106', name: 'Koli Bandi', category: 'Sarf', stock: 500, price: 14 },
    { id: 'p-107', name: 'Sevkiyat Etiketi', category: 'Sarf', stock: 920, price: 2.75 },
  ],
  'w-02': [
    { id: 'p-201', name: 'Kargo Kutusu L', category: 'Ambalaj', stock: 420, price: 17.75 },
    { id: 'p-202', name: 'Palet Strech Film', category: 'Ambalaj', stock: 146, price: 91 },
    { id: 'p-203', name: 'Kargo Kutusu M', category: 'Ambalaj', stock: 315, price: 13.4 },
    { id: 'p-204', name: 'Siparis Fisi', category: 'Sarf', stock: 780, price: 1.8 },
  ],
  'w-03': [
    { id: 'p-301', name: 'Konveyor Motoru', category: 'Yedek Parca', stock: 6, price: 12990 },
    { id: 'p-302', name: 'Zincir Dislisi', category: 'Yedek Parca', stock: 11, price: 2200 },
    { id: 'p-303', name: 'PLC Karti', category: 'Elektronik', stock: 7, price: 7450 },
  ],
}

const productCatalog: Product[] = [
  { id: 'm-001', name: 'Barkod Yazici', category: 'Donanim', stock: 1, price: 4200 },
  { id: 'm-002', name: 'RFID Etiket', category: 'Sarf', stock: 100, price: 9.5 },
  { id: 'm-003', name: 'Forklift Lastigi', category: 'Bakim', stock: 2, price: 1850 },
  { id: 'm-004', name: 'Kargo Kutusu XL', category: 'Ambalaj', stock: 50, price: 21.25 },
  { id: 'm-005', name: 'El Terminali Pro', category: 'Donanim', stock: 4, price: 7500 },
  { id: 'm-006', name: 'Sensor Modulu', category: 'Elektronik', stock: 8, price: 1140 },
]

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

const paginate = <T,>(items: T[], pageNumber: number, pageSize: number): PaginatedData<T> => {
  const safePageSize = pageSize > 0 ? pageSize : 5
  const totalDatas = items.length
  const totalPage = Math.max(1, Math.ceil(totalDatas / safePageSize))
  const safePageNumber = Math.min(Math.max(pageNumber, 1), totalPage)
  const startIndex = (safePageNumber - 1) * safePageSize
  const pageItems = items.slice(startIndex, startIndex + safePageSize)

  return {
    Datas: pageItems,
    PageSize: safePageSize,
    PageNumber: safePageNumber,
    TotalDatas: totalDatas,
    TotalPage: totalPage,
    IsFirstPage: safePageNumber === 1,
    IsLastPage: safePageNumber === totalPage,
  }
}

export const mockWarehouseApi = {
  async getExistingProducts(): Promise<Product[]> {
    await sleep(180)
    return [...productCatalog]
  },

  async getWarehouses(): Promise<Warehouse[]> {
    await sleep(180)
    return [...warehouseCatalog]
  },

  async updateWarehouse(payload: Warehouse): Promise<Warehouse> {
    await sleep(180)
    const index = warehouseCatalog.findIndex((warehouse) => warehouse.id === payload.id)
    if (index >= 0) {
      warehouseCatalog[index] = payload
    }
    return payload
  },

  async getWarehouseProducts(params: {
    warehouseId: string
    pageNumber: number
    pageSize: number
  }): Promise<ApiResponse<PaginatedData<Product>>> {
    await sleep(220)

    const products = productsByWarehouse[params.warehouseId] ?? []

    return {
      data: paginate(products, params.pageNumber, params.pageSize),
    }
  },

  async addWarehouseProduct(warehouseId: string, payload: ProductForm): Promise<Product> {
    await sleep(180)

    const nextProduct: Product = {
      id: `p-${Date.now()}`,
      ...payload,
    }

    if (!productsByWarehouse[warehouseId]) {
      productsByWarehouse[warehouseId] = []
    }

    productsByWarehouse[warehouseId].push(nextProduct)
    return nextProduct
  },

  async addExistingProductToWarehouse(warehouseId: string, productId: string): Promise<Product> {
    await sleep(180)

    const existingProduct = productCatalog.find((product) => product.id === productId)
    if (!existingProduct) {
      throw new Error('Product not found in catalog')
    }

    const nextProduct: Product = {
      ...existingProduct,
      id: `p-${Date.now()}`,
      stock: Math.max(existingProduct.stock, 1),
    }

    if (!productsByWarehouse[warehouseId]) {
      productsByWarehouse[warehouseId] = []
    }

    productsByWarehouse[warehouseId].push(nextProduct)
    return nextProduct
  },

  async updateWarehouseProduct(warehouseId: string, payload: Product): Promise<Product> {
    await sleep(180)

    const products = productsByWarehouse[warehouseId] ?? []
    const index = products.findIndex((product) => product.id === payload.id)

    if (index >= 0) {
      products[index] = payload
    }

    return payload
  },

  async deleteWarehouseProduct(warehouseId: string, productId: string): Promise<void> {
    await sleep(140)

    const products = productsByWarehouse[warehouseId] ?? []
    const nextProducts = products.filter((product) => product.id !== productId)
    productsByWarehouse[warehouseId] = nextProducts
  },

  async deleteWarehouseProducts(warehouseId: string, productIds: string[]): Promise<void> {
    await sleep(180)

    const ids = new Set(productIds)
    const products = productsByWarehouse[warehouseId] ?? []
    productsByWarehouse[warehouseId] = products.filter((product) => !ids.has(product.id))
  },
}
