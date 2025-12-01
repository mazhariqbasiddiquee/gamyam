import { useState, useEffect, useMemo } from 'react'
import './App.css'
import productsData from '../public/products.json'

interface Product {
  id: number
  name: string
  price: number
  category: string
  stock: number
  description?: string
  createdAt: string
  isActive: boolean
  tags: string[]
}

function App() {

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('products')
    return saved ? JSON.parse(saved) : productsData
  })

  // Save to localStorage whenever products change
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products))
  }, [products])
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    price: '',
    category: '',
    stock: '',
    description: '',
    tags: '',
    isActive: true,
    createdAt: ''
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})



  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])

  // Filter products based on search with regex support
  const filteredProducts = useMemo(() => {
    if (!debouncedSearchTerm) return products
    
    try {
      const regex = new RegExp(debouncedSearchTerm, 'i')
      const response= products.filter(product =>
        regex.test(product.name)||regex.test(product.category) || 
        regex.test(product.tags.join(' '))
 
      )
      
      return response
    } catch {
      // Fallback to simple string search if regex is invalid
      return products.filter(product =>
        product.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      )
    }
  }, [products, debouncedSearchTerm])

  // Paginate products
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredProducts, currentPage, itemsPerPage])

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.name.trim()) errors.name = 'Name is required'
    if (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      errors.price = 'Valid price is required'
    }
    if (!formData.category.trim()) errors.category = 'Category is required'
    if (!formData.stock || isNaN(Number(formData.stock)) || Number(formData.stock) < 0) {
      errors.stock = 'Stock is required and must be a valid number'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    const productData = {
      id: editingProduct ? editingProduct.id : Number(formData.id),
      name: formData.name,
      price: Number(formData.price),
      category: formData.category,
      stock: Number(formData.stock),
      description: formData.description,
      createdAt: formData.createdAt || new Date().toISOString(),
      isActive: formData.isActive,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
    }

    if (editingProduct) {
      const updatedProducts = products.map(p => 
        p.id === editingProduct.id ? { ...productData, id: editingProduct.id } : p
      )
      setProducts(updatedProducts)
      localStorage.setItem('products', JSON.stringify(updatedProducts))
      alert('Product updated successfully!')
    } else {
      const updatedProducts = [...products, productData]
      setProducts(updatedProducts)
      localStorage.setItem('products', JSON.stringify(updatedProducts))
      alert('Product added successfully!')
    }

    resetForm()
  }

  const resetForm = () => {
    const nextId = Math.max(...products.map(p => p.id), 0) + 1
    setFormData({ 
      id: nextId.toString(), 
      name: '', 
      price: '', 
      category: '', 
      stock: '', 
      description: '', 
      tags: '', 
      isActive: true, 
      createdAt: new Date().toISOString().slice(0, 16)
    })
    setFormErrors({})
    setShowForm(false)
    setEditingProduct(null)
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      id: product.id.toString(),
      name: product.name,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      description: product.description || '',
      tags: product.tags.join(', '),
      isActive: product.isActive,
      createdAt: new Date(product.createdAt).toISOString().slice(0, 16)
    })
    setShowForm(true)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Product Management</h1>
        <div className="header-controls">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="reset-btn"
              >
                ×
              </button>
            )}
          </div>
          <div className="view-toggle">
            <button 
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
            >
              List
            </button>
            <button 
              className={viewMode === 'card' ? 'active' : ''}
              onClick={() => setViewMode('card')}
            >
              Card
            </button>
          </div>
          <button className="add-btn" onClick={() => setShowForm(true)}>Add Product</button>
        </div>
      </header>

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>ID *</label>
                <input
                  type="number"
                  value={formData.id}
                  onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
                  disabled={!!editingProduct}
                />
              </div>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className={formErrors.name ? 'error' : ''}
                />
                {formErrors.name && <span className="error-msg">{formErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Price *</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  className={formErrors.price ? 'error' : ''}
                />
                {formErrors.price && <span className="error-msg">{formErrors.price}</span>}
              </div>
              <div className="form-group">
                <label>Category *</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className={formErrors.category ? 'error' : ''}
                />
                {formErrors.category && <span className="error-msg">{formErrors.category}</span>}
              </div>
              <div className="form-group">
                <label>Stock *</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                  className={formErrors.stock ? 'error' : ''}
                />
                {formErrors.stock && <span className="error-msg">{formErrors.stock}</span>}
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Tags (comma separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="e.g. wireless, electronics, office"
                />
              </div>
              <div className="form-group">
                <label>Created At</label>
                <input
                  type="datetime-local"
                  value={formData.createdAt}
                  onChange={(e) => setFormData(prev => ({ ...prev, createdAt: e.target.value }))}
                />
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                  <span>Active Product</span>
                </label>
              </div>
              <div className="form-actions">
                <button type="button" onClick={resetForm}>Cancel</button>
                <button type="submit">{editingProduct ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="main">
        {filteredProducts.length === 0 ? (
          <div className="no-products">
            <p>No products found</p>
          </div>
        ) : viewMode === 'list' ? (
          <div className="table-container">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Tags</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map(product => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>₹{product.price}</td>
                    <td>{product.category}</td>
                    <td>{product.stock}</td>
                    <td>
                      <div className="tags">
                        {product.tags.map(tag => (
                          <span key={tag} className="tag">{tag}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`status ${product.isActive ? 'active' : 'inactive'}`}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => handleEdit(product)} className="edit-btn">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="cards-container">
            {paginatedProducts.map(product => (
              <div key={product.id} className="product-card">
                <h3>{product.name}</h3>
                <p className="price">₹{product.price}</p>
                <p className="category">{product.category}</p>
                <p className="stock">Stock: {product.stock}</p>
                <div className="tags">
                  {product.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
                <span className={`status ${product.isActive ? 'active' : 'inactive'}`}>
                  {product.isActive ? 'Active' : 'Inactive'}
                </span>
                {product.description && <p className="description">{product.description}</p>}
                <button onClick={() => handleEdit(product)} className="edit-btn">Edit</button>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <select 
              value={itemsPerPage} 
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value))
                setCurrentPage(1)
              }}
              className="page-select"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <select 
              value={currentPage} 
              onChange={(e) => setCurrentPage(Number(e.target.value))}
              className="page-select"
            >
              {Array.from({length: totalPages}, (_, i) => (
                <option key={i + 1} value={i + 1}>Page {i + 1}</option>
              ))}
            </select>
            <span>of {totalPages}</span>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App