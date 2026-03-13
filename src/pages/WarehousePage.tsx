import { useCallback, useEffect, useMemo, useState } from 'react'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditIcon from '@mui/icons-material/Edit'
import LogoutIcon from '@mui/icons-material/Logout'
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material'
import { mockWarehouseApi } from '../services/mockWarehouseApi'
import {
  type PaginatedData,
  type Product,
  type ProductForm,
  type Warehouse,
  type WarehouseForm,
} from '../types/warehouse'
import { useAuth } from '../auth/AuthContext'
import '../App.css'

const defaultProductForm: ProductForm = {
  name: '',
  category: '',
  stock: 0,
  price: 0,
}

const defaultWarehouseForm: WarehouseForm = {
  name: '',
  city: '',
  manager: '',
}

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0f766e',
    },
    secondary: {
      main: '#ff7a59',
    },
    background: {
      default: '#f2f5f9',
      paper: '#ffffffd9',
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: 'Space Grotesk, Segoe UI, Tahoma, sans-serif',
    h4: {
      fontSize: '2rem',
      lineHeight: 1.2,
    },
    h5: {
      fontSize: '1.85rem',
      lineHeight: 1.22,
    },
    h6: {
      fontSize: '1.7rem',
      lineHeight: 1.25,
    },
    body1: {
      fontSize: '0.98rem',
    },
    body2: {
      fontSize: '0.92rem',
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiFormControl: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiButton: {
      defaultProps: {
        size: 'small',
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 12,
          fontWeight: 600,
        },
      },
    },
    MuiChip: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiTable: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          paddingTop: 10,
          paddingBottom: 10,
        },
        head: {
          color: '#4b5563',
          fontWeight: 700,
          backgroundColor: '#f8fafc',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backdropFilter: 'blur(6px)',
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background:
            'radial-gradient(circle at 12% 12%, rgba(15, 118, 110, 0.18), transparent 30%), radial-gradient(circle at 88% 18%, rgba(255, 122, 89, 0.18), transparent 28%), linear-gradient(180deg, #f7f9fc 0%, #eef2f7 100%)',
          minHeight: '100vh',
        },
      },
    },
  },
})

export function WarehousePage() {
  const { logout } = useAuth()
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [existingProducts, setExistingProducts] = useState<Product[]>([])
  const [selectedExistingProductId, setSelectedExistingProductId] = useState('')
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('')
  const [productsPage, setProductsPage] = useState<PaginatedData<Product> | null>(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [isLoadingProducts, setIsLoadingProducts] = useState(false)
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null)
  const [warehouseForm, setWarehouseForm] = useState<WarehouseForm>(defaultWarehouseForm)
  const [newProductForm, setNewProductForm] = useState<ProductForm>(defaultProductForm)

  const selectedWarehouse = useMemo(
    () => warehouses.find((warehouse) => warehouse.id === selectedWarehouseId),
    [warehouses, selectedWarehouseId],
  )

  const currentProducts = productsPage?.Datas ?? []

  const loadProducts = useCallback(
    async (warehouseId: string, requestedPageNumber: number, requestedPageSize: number) => {
      setIsLoadingProducts(true)
      try {
        const response = await mockWarehouseApi.getWarehouseProducts({
          warehouseId,
          pageNumber: requestedPageNumber,
          pageSize: requestedPageSize,
        })
        const pageData = response.data
        setProductsPage(pageData)
        setSelectedProductIds((prev) =>
          prev.filter((id) => pageData.Datas.some((product) => product.id === id)),
        )
      } finally {
        setIsLoadingProducts(false)
      }
    },
    [],
  )

  useEffect(() => {
    const init = async () => {
      const [allWarehouses, catalogProducts] = await Promise.all([
        mockWarehouseApi.getWarehouses(),
        mockWarehouseApi.getExistingProducts(),
      ])

      setWarehouses(allWarehouses)
      setExistingProducts(catalogProducts)

      if (allWarehouses.length > 0) {
        setSelectedWarehouseId(allWarehouses[0].id)
      }
    }

    void init()
  }, [])

  useEffect(() => {
    if (!selectedWarehouseId) {
      return
    }

    void loadProducts(selectedWarehouseId, pageNumber, pageSize)
  }, [selectedWarehouseId, pageNumber, pageSize, loadProducts])

  const refreshWithPageFix = async (requestedPageNumber = pageNumber) => {
    if (!selectedWarehouseId) {
      return
    }

    const response = await mockWarehouseApi.getWarehouseProducts({
      warehouseId: selectedWarehouseId,
      pageNumber: requestedPageNumber,
      pageSize,
    })
    const pageData = response.data

    setProductsPage(pageData)
    setSelectedProductIds((prev) =>
      prev.filter((id) => pageData.Datas.some((product) => product.id === id)),
    )

    if (pageData.Datas.length === 0 && !pageData.IsFirstPage) {
      setPageNumber(pageData.PageNumber - 1)
      return
    }

    if (pageData.PageNumber !== requestedPageNumber) {
      setPageNumber(pageData.PageNumber)
      return
    }

    if (pageData.PageSize !== pageSize) {
      setPageSize(pageData.PageSize)
    }
  }

  const handleWarehouseChange = (warehouseId: string) => {
    setSelectedWarehouseId(warehouseId)
    setPageNumber(1)
    setSelectedProductIds([])
    setEditingProduct(null)
  }

  const openWarehouseModal = () => {
    if (!selectedWarehouse) {
      return
    }

    setEditingWarehouse(selectedWarehouse)
    setWarehouseForm({
      name: selectedWarehouse.name,
      city: selectedWarehouse.city,
      manager: selectedWarehouse.manager,
    })
  }

  const handleWarehouseFormChange = (field: keyof WarehouseForm, value: string) => {
    setWarehouseForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSaveWarehouse = async () => {
    if (!editingWarehouse) {
      return
    }

    const updatedWarehouse: Warehouse = {
      ...editingWarehouse,
      name: warehouseForm.name.trim() || editingWarehouse.name,
      city: warehouseForm.city.trim() || editingWarehouse.city,
      manager: warehouseForm.manager.trim() || editingWarehouse.manager,
    }

    await mockWarehouseApi.updateWarehouse(updatedWarehouse)

    setWarehouses((prev) =>
      prev.map((warehouse) =>
        warehouse.id === updatedWarehouse.id ? updatedWarehouse : warehouse,
      ),
    )
    setEditingWarehouse(null)
  }

  const handleAddExistingProduct = async () => {
    if (!selectedWarehouseId || !selectedExistingProductId) {
      return
    }

    await mockWarehouseApi.addExistingProductToWarehouse(
      selectedWarehouseId,
      selectedExistingProductId,
    )

    setSelectedExistingProductId('')

    const nextTotal = (productsPage?.TotalDatas ?? 0) + 1
    const nextLastPage = Math.max(1, Math.ceil(nextTotal / pageSize))
    setSelectedProductIds([])

    if (nextLastPage !== pageNumber) {
      setPageNumber(nextLastPage)
      return
    }

    await refreshWithPageFix(nextLastPage)
  }

  const handleToggleProduct = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    )
  }

  const handleToggleAllProducts = (checked: boolean) => {
    if (checked) {
      setSelectedProductIds(currentProducts.map((product) => product.id))
      return
    }

    setSelectedProductIds([])
  }

  const handleRemoveSelected = async () => {
    if (!selectedWarehouseId || selectedProductIds.length === 0) {
      return
    }

    await mockWarehouseApi.deleteWarehouseProducts(selectedWarehouseId, selectedProductIds)
    setSelectedProductIds([])
    await refreshWithPageFix()
  }

  const handleModalChange = (field: keyof ProductForm, value: string) => {
    if (!editingProduct) {
      return
    }

    if (field === 'stock' || field === 'price') {
      const numericValue = Number(value)
      setEditingProduct({
        ...editingProduct,
        [field]: Number.isNaN(numericValue) ? 0 : numericValue,
      })
      return
    }

    setEditingProduct({
      ...editingProduct,
      [field]: value,
    })
  }

  const handleSaveProduct = async () => {
    if (!selectedWarehouseId || !editingProduct) {
      return
    }

    await mockWarehouseApi.updateWarehouseProduct(selectedWarehouseId, editingProduct)
    setEditingProduct(null)
    await refreshWithPageFix()
  }

  const handleDeleteProductFromModal = async () => {
    if (!selectedWarehouseId || !editingProduct) {
      return
    }

    const deletingProductId = editingProduct.id
    await mockWarehouseApi.deleteWarehouseProduct(selectedWarehouseId, deletingProductId)
    setEditingProduct(null)
    setSelectedProductIds((prev) => prev.filter((id) => id !== deletingProductId))
    await refreshWithPageFix()
  }

  const handleNewProductChange = (field: keyof ProductForm, value: string) => {
    if (field === 'stock' || field === 'price') {
      const numericValue = Number(value)
      setNewProductForm((prev) => ({
        ...prev,
        [field]: Number.isNaN(numericValue) ? 0 : numericValue,
      }))
      return
    }

    setNewProductForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleAddProduct = async () => {
    if (!selectedWarehouseId || !newProductForm.name.trim()) {
      return
    }

    await mockWarehouseApi.addWarehouseProduct(selectedWarehouseId, {
      name: newProductForm.name.trim(),
      category: newProductForm.category.trim() || 'Genel',
      stock: newProductForm.stock,
      price: newProductForm.price,
    })

    setNewProductForm(defaultProductForm)

    const nextTotal = (productsPage?.TotalDatas ?? 0) + 1
    const nextLastPage = Math.max(1, Math.ceil(nextTotal / pageSize))
    setSelectedProductIds([])

    if (nextLastPage !== pageNumber) {
      setPageNumber(nextLastPage)
      return
    }

    await refreshWithPageFix(nextLastPage)
  }

  const selectedCount = selectedProductIds.length
  const allSelected =
    currentProducts.length > 0 &&
    selectedCount > 0 &&
    currentProducts.every((product) => selectedProductIds.includes(product.id))

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 2.75 } }}>
        <Stack spacing={2}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 2.25 },
              border: '1px solid #d9e2ef',
              boxShadow: '0 22px 50px rgba(15, 23, 42, 0.07)',
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,251,255,0.88) 100%)',
            }}
          >
            <Stack spacing={1.5}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
              >
                <Stack>
                  <Typography variant="h5" fontWeight={700}>
                    Depo Yonetim Paneli
                  </Typography>
                </Stack>
                <Button variant="text" color="inherit" startIcon={<LogoutIcon />} onClick={logout}>
                  Cikis Yap
                </Button>
              </Stack>
              <Grid container spacing={1.5} alignItems="center">
                <Grid size={{ xs: 12, md: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel id="warehouse-select-label">Depo</InputLabel>
                    <Select
                      labelId="warehouse-select-label"
                      value={selectedWarehouseId}
                      label="Depo"
                      onChange={(event) => handleWarehouseChange(event.target.value)}
                    >
                      {warehouses.map((warehouse) => (
                        <MenuItem key={warehouse.id} value={warehouse.id}>
                          {warehouse.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                    <Chip
                      color="primary"
                      sx={{
                        bgcolor: 'rgba(15, 118, 110, 0.13)',
                        color: '#0f766e',
                        fontWeight: 600,
                      }}
                      label={`Lokasyon: ${selectedWarehouse?.city ?? '-'}`}
                    />
                    <Chip
                      sx={{ bgcolor: 'rgba(148, 163, 184, 0.18)', color: '#334155', fontWeight: 600 }}
                      label={`Toplam Urun: ${productsPage?.TotalDatas ?? 0}`}
                    />
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 2 }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<EditIcon />}
                    disabled={!selectedWarehouse}
                    onClick={openWarehouseModal}
                  >
                    Depo Bilgilerini Guncelle
                  </Button>
                </Grid>
              </Grid>
            </Stack>
          </Paper>

          <Grid container spacing={2} alignItems="stretch">
            <Grid size={{ xs: 12, lg: 8 }}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, md: 2.25 },
                  border: '1px solid #d9e2ef',
                  height: '100%',
                  boxShadow: '0 18px 38px rgba(15, 23, 42, 0.06)',
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                  <Typography variant="h6" fontWeight={700}>
                    Urunler
                  </Typography>
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    disabled={selectedCount === 0 || isLoadingProducts}
                    onClick={() => {
                      void handleRemoveSelected()
                    }}
                  >
                    Secilenleri Kaldir ({selectedCount})
                  </Button>
                </Stack>

                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={allSelected}
                            indeterminate={selectedCount > 0 && !allSelected}
                            onChange={(event) => handleToggleAllProducts(event.target.checked)}
                          />
                        </TableCell>
                        <TableCell>Urun Adi</TableCell>
                        <TableCell>Kategori</TableCell>
                        <TableCell align="right">Stok</TableCell>
                        <TableCell align="right">Birim Fiyat (TL)</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {isLoadingProducts ? (
                        <TableRow>
                          <TableCell colSpan={5} align="center" sx={{ py: 2 }}>
                            <Stack direction="row" justifyContent="center" alignItems="center" spacing={1}>
                              <CircularProgress size={20} />
                              <Typography variant="body2">Urunler yukleniyor...</Typography>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ) : (
                        currentProducts.map((product) => (
                          <TableRow key={product.id} hover>
                            <TableCell padding="checkbox">
                              <Checkbox
                                checked={selectedProductIds.includes(product.id)}
                                onChange={() => handleToggleProduct(product.id)}
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="text"
                                sx={{ p: 0, textTransform: 'none', fontWeight: 600 }}
                                onClick={() => setEditingProduct(product)}
                              >
                                {product.name}
                              </Button>
                            </TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell align="right">{product.stock}</TableCell>
                            <TableCell align="right">{product.price.toLocaleString('tr-TR')}</TableCell>
                          </TableRow>
                        ))
                      )}

                      {!isLoadingProducts && currentProducts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} align="center">
                            Bu depoda urun bulunmuyor.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Box>

                <TablePagination
                  component="div"
                  count={productsPage?.TotalDatas ?? 0}
                  page={Math.max((productsPage?.PageNumber ?? 1) - 1, 0)}
                  rowsPerPage={productsPage?.PageSize ?? pageSize}
                  rowsPerPageOptions={[5, 10, 20]}
                  onPageChange={(_, nextPage) => {
                    setSelectedProductIds([])
                    setPageNumber(nextPage + 1)
                  }}
                  onRowsPerPageChange={(event) => {
                    setSelectedProductIds([])
                    setPageSize(Number(event.target.value))
                    setPageNumber(1)
                  }}
                  sx={{ '.MuiTablePagination-toolbar': { minHeight: 44 } }}
                />
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, md: 2.25 },
                  border: '1px solid #d9e2ef',
                  height: '100%',
                  boxShadow: '0 18px 38px rgba(15, 23, 42, 0.06)',
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(247,250,255,0.88) 100%)',
                }}
              >
                <Stack spacing={1.5}>
                  <Typography variant="h6" fontWeight={700}>
                    Ekleme Islemleri
                  </Typography>

                  <Typography variant="subtitle2" fontWeight={700}>
                    Yeni Urun Ekle
                  </Typography>
                  <Grid container spacing={1.25}>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        label="Urun Adi"
                        fullWidth
                        value={newProductForm.name}
                        onChange={(event) => handleNewProductChange('name', event.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        label="Kategori"
                        fullWidth
                        value={newProductForm.category}
                        onChange={(event) => handleNewProductChange('category', event.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        label="Stok"
                        type="number"
                        fullWidth
                        value={newProductForm.stock}
                        onChange={(event) => handleNewProductChange('stock', event.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        label="Fiyat"
                        type="number"
                        fullWidth
                        value={newProductForm.price}
                        onChange={(event) => handleNewProductChange('price', event.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<AddCircleOutlineIcon />}
                        onClick={() => {
                          void handleAddProduct()
                        }}
                      >
                        Yeni Urun Ekle
                      </Button>
                    </Grid>
                  </Grid>

                  <Divider />

                  <Typography variant="subtitle2" fontWeight={700}>
                    Ürünü Depoya Ekle
                  </Typography>
                  <FormControl fullWidth>
                    <InputLabel id="existing-product-select-label">Ürünler</InputLabel>
                    <Select
                      labelId="existing-product-select-label"
                      value={selectedExistingProductId}
                      label="Ürünler"
                      onChange={(event) => setSelectedExistingProductId(event.target.value)}
                    >
                      {existingProducts.map((product) => (
                        <MenuItem key={product.id} value={product.id}>
                          {product.name} - {product.category} - {product.price.toLocaleString('tr-TR')} TL
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<AddCircleOutlineIcon />}
                    disabled={!selectedExistingProductId || isLoadingProducts}
                    onClick={() => {
                      void handleAddExistingProduct()
                    }}
                  >
                    Secili Urunu Depoya Ekle
                  </Button>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Stack>

        <Dialog
          open={Boolean(editingProduct)}
          onClose={() => setEditingProduct(null)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>{editingProduct?.name ?? 'Urun Detayi'}</DialogTitle>
          <DialogContent>
            <Stack spacing={1.5} sx={{ mt: 1 }}>
              <TextField
                label="Urun Adi"
                value={editingProduct?.name ?? ''}
                onChange={(event) => handleModalChange('name', event.target.value)}
              />
              <TextField
                label="Kategori"
                value={editingProduct?.category ?? ''}
                onChange={(event) => handleModalChange('category', event.target.value)}
              />
              <Divider />
              <Grid container spacing={1.25}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    type="number"
                    label="Stok"
                    fullWidth
                    value={editingProduct?.stock ?? 0}
                    onChange={(event) => handleModalChange('stock', event.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    type="number"
                    label="Fiyat"
                    fullWidth
                    value={editingProduct?.price ?? 0}
                    onChange={(event) => handleModalChange('price', event.target.value)}
                  />
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
            <Button
              color="error"
              onClick={() => {
                void handleDeleteProductFromModal()
              }}
            >
              Urunu Sil
            </Button>
            <Stack direction="row" spacing={1}>
              <Button onClick={() => setEditingProduct(null)}>Iptal</Button>
              <Button
                variant="contained"
                onClick={() => {
                  void handleSaveProduct()
                }}
              >
                Kaydet
              </Button>
            </Stack>
          </DialogActions>
        </Dialog>

        <Dialog
          open={Boolean(editingWarehouse)}
          onClose={() => setEditingWarehouse(null)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>Depo Bilgilerini Guncelle</DialogTitle>
          <DialogContent>
            <Stack spacing={1.5} sx={{ mt: 1 }}>
              <TextField
                label="Depo Adi"
                value={warehouseForm.name}
                onChange={(event) => handleWarehouseFormChange('name', event.target.value)}
                fullWidth
              />
              <TextField
                label="Sehir"
                value={warehouseForm.city}
                onChange={(event) => handleWarehouseFormChange('city', event.target.value)}
                fullWidth
              />
              <TextField
                label="Sorumlu"
                value={warehouseForm.manager}
                onChange={(event) => handleWarehouseFormChange('manager', event.target.value)}
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setEditingWarehouse(null)}>Iptal</Button>
            <Button variant="contained" onClick={() => void handleSaveWarehouse()}>
              Kaydet
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </ThemeProvider>
  )
}

