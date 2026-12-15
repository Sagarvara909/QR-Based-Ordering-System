import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Download,
  FileText,
  Flame,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Menu as MenuIcon,
  Minus,
  Plus,
  Printer,
  QrCode,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Utensils,
  UtensilsCrossed,
  WalletCards,
  X,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import {
  branches,
  categories,
  initialDemoState,
  type DemoState,
  type MenuItem,
  type Order,
  type OrderLine,
  type OrderStatus,
} from './data'
import './App.css'

const RevenueChart = lazy(() => import('./RevenueChart'))

type View = 'customer' | 'admin' | 'kitchen'
type AdminPage = 'overview' | 'menu' | 'orders' | 'tables' | 'invoices'
type CartLine = OrderLine & { key: string }

const STORAGE_KEY = 'dineflow-demo-v1'
const statusFlow: OrderStatus[] = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Served', 'Completed']
const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

function readDemoState(): DemoState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return structuredClone(initialDemoState)
    const parsed: unknown = JSON.parse(stored)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'menu' in parsed &&
      Array.isArray(parsed.menu) &&
      'orders' in parsed &&
      Array.isArray(parsed.orders)
    ) {
      const storedCategories = 'categories' in parsed && Array.isArray(parsed.categories) ? parsed.categories : []
      return { ...(parsed as DemoState), categories: storedCategories }
    }
    console.warn('DineFlow demo data was invalid; using the sample dataset.')
  } catch (error) {
    console.error('Unable to load DineFlow demo data from local storage.', error)
  }
  return structuredClone(initialDemoState)
}

function shortTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

function statusClass(status: OrderStatus) {
  return `status status-${status.toLowerCase()}`
}

function App() {
  const [demo, setDemo] = useState<DemoState>(readDemoState)
  const [view, setView] = useState<View>('customer')
  const [adminPage, setAdminPage] = useState<AdminPage>('overview')
  const [branchId, setBranchId] = useState(() => {
    const requestedBranch = new URLSearchParams(window.location.search).get('branch')
    return branches.find((entry) => entry.id === requestedBranch)?.id ?? 'main'
  })
  const [table, setTable] = useState(() => {
    const requestedTable = Number(new URLSearchParams(window.location.search).get('table'))
    return Number.isInteger(requestedTable) && requestedTable >= 1 && requestedTable <= 20 ? requestedTable : 1
  })
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [itemOpen, setItemOpen] = useState<MenuItem | null>(null)
  const [itemQuantity, setItemQuantity] = useState(1)
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([])
  const [itemInstructions, setItemInstructions] = useState('')
  const [cartInstructions, setCartInstructions] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('Online (simulated)')
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null)
  const [notice, setNotice] = useState('')
  const [menuEditor, setMenuEditor] = useState<MenuItem | 'new' | null>(null)
  const [menuSearch, setMenuSearch] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [tablePreview, setTablePreview] = useState<number | null>(null)
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null)
  const [whatsappOrder, setWhatsappOrder] = useState<Order | null>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const branch = branches.find((entry) => entry.id === branchId) ?? branches[0]
  const allCategories = [...categories, ...demo.categories]
  const currentBranchOrders = demo.orders.filter((order) => order.branchId === branchId)
  const activeOrders = currentBranchOrders.filter(
    (order) => !['Completed', 'Cancelled'].includes(order.status),
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo))
    } catch (error) {
      console.error('Unable to save DineFlow demo data to local storage.', error)
    }
  }, [demo])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const visibleDishes = useMemo(() => {
    const search = query.trim().toLowerCase()
    return demo.menu.filter((dish) => {
      const inCategory = category === 'All' || dish.category === category
      const matches = !search || `${dish.name} ${dish.description} ${dish.category}`.toLowerCase().includes(search)
      return inCategory && matches
    })
  }, [category, demo.menu, query])

  const cartSubtotal = cart.reduce(
    (sum, line) =>
      sum +
      line.quantity *
        (line.unitPrice + line.addOns.reduce((addonTotal, addon) => addonTotal + addon.price, 0)),
    0,
  )
  const cartDiscount = cartSubtotal >= 1000 ? 50 : 0
  const cartTax = Math.round(cartSubtotal * 0.05)
  const cartTotal = cartSubtotal + cartTax - cartDiscount

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setDemo((current) => ({
      ...current,
      orders: current.orders.map((order) => (order.id === id ? { ...order, status } : order)),
    }))
  }

  const openDish = (dish: MenuItem) => {
    setItemOpen(dish)
    setItemQuantity(1)
    setSelectedAddOns([])
    setItemInstructions('')
  }

  const addDishToCart = () => {
    if (!itemOpen) return
    const line: CartLine = {
      key: `${itemOpen.id}-${Date.now()}`,
      itemId: itemOpen.id,
      name: itemOpen.name,
      quantity: itemQuantity,
      unitPrice: itemOpen.price,
      addOns: itemOpen.addOns.filter((addon) => selectedAddOns.includes(addon.name)),
      instructions: itemInstructions.trim(),
    }
    setCart((current) => [...current, line])
    setItemOpen(null)
    setNotice(`${itemOpen.name} added to your order`)
  }

  const changeCartQuantity = (key: string, change: number) => {
    setCart((current) =>
      current
        .map((line) => (line.key === key ? { ...line, quantity: line.quantity + change } : line))
        .filter((line) => line.quantity > 0),
    )
  }

  const placeOrder = () => {
    if (!cart.length) return
    const sequence = Math.max(2048, ...demo.orders.map((order) => Number(order.id.replace(/\D/g, '')) || 0)) + 1
    const id = `DF-${sequence}`
    const order: Order = {
      id,
      invoiceId: `INV-${sequence}`,
      branchId,
      table,
      items: cart.map((line, index) => ({
        itemId: line.itemId,
        name: line.name,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        addOns: line.addOns,
        instructions: [line.instructions, index === 0 ? cartInstructions.trim() : ''].filter(Boolean).join(' · '),
      })),
      subtotal: cartSubtotal,
      tax: cartTax,
      discount: cartDiscount,
      total: cartTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'Online (simulated)' ? 'Paid (simulated)' : 'Pay at counter',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }
    setDemo((current) => ({ ...current, orders: [order, ...current.orders] }))
    setCart([])
    setCartInstructions('')
    setPlacedOrder(order)
    setCartOpen(false)
  }

  const resetDemo = () => {
    if (!window.confirm('Reset all menu and order changes to the original sample data?')) return
    setDemo(structuredClone(initialDemoState))
    setCart([])
    setPlacedOrder(null)
    setTable(1)
    setCategory('All')
    setQuery('')
    setNotice('Demo data has been reset')
  }

  const navigate = (nextView: View) => {
    setView(nextView)
    setMobileNavOpen(false)
    if (nextView !== 'customer') setPlacedOrder(null)
  }

  const saveMenuItem = (item: MenuItem) => {
    setDemo((current) => {
      const exists = current.menu.some((entry) => entry.id === item.id)
      return {
        ...current,
        menu: exists
          ? current.menu.map((entry) => (entry.id === item.id ? item : entry))
          : [item, ...current.menu],
      }
    })
    setMenuEditor(null)
    setNotice('Menu item saved')
  }

  const deleteMenuItem = (item: MenuItem) => {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return
    setDemo((current) => ({ ...current, menu: current.menu.filter((entry) => entry.id !== item.id) }))
    setNotice(`${item.name} removed from the menu`)
  }

  const addCategory = () => {
    const clean = newCategory.trim()
    if (!clean || allCategories.some((entry) => entry.toLowerCase() === clean.toLowerCase())) return
    setDemo((current) => ({ ...current, categories: [...current.categories, clean] }))
    setNewCategory('')
    setNotice(`${clean} category added`)
  }

  const downloadQr = (tableNumber: number) => {
    const svg = document.getElementById(`table-qr-${tableNumber}`)
    if (!svg) {
      setNotice('QR code is not ready yet')
      return
    }
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `dineflow-table-${String(tableNumber).padStart(2, '0')}.svg`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice(`QR code for Table ${String(tableNumber).padStart(2, '0')} downloaded`)
  }

  const printInvoice = () => window.print()

  const branchRevenue = currentBranchOrders
    .filter((order) => order.status !== 'Cancelled')
    .reduce((sum, order) => sum + order.total, 0)
  const branchPending = currentBranchOrders.filter((order) =>
    ['Pending', 'Accepted', 'Preparing'].includes(order.status),
  ).length
  const completedOrders = currentBranchOrders.filter((order) => order.status === 'Completed').length

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="mobile-menu icon-button" aria-label="Toggle navigation" onClick={() => setMobileNavOpen(!mobileNavOpen)}>
          <MenuIcon size={20} />
        </button>
        <a className="brand-lockup" href="#" onClick={(event) => { event.preventDefault(); navigate('customer') }}>
          <span className="brand-mark"><UtensilsCrossed size={19} /></span>
          <span className="brand-name">dineflow<span>.</span><small>SMART RESTAURANT OS</small></span>
        </a>
        <div className="topbar-right">
          <span className="demo-pill"><span /> INTERACTIVE DEMO – SAMPLE DATA</span>
          <span className="top-divider" />
          <div className="branch-select">
            <MapPin size={15} />
            <select aria-label="Select branch" value={branchId} onChange={(event) => { setBranchId(event.target.value); setPlacedOrder(null) }}>
              {branches.map((entry) => <option value={entry.id} key={entry.id}>{entry.name}</option>)}
            </select>
            <ChevronDown size={14} />
          </div>
          <button className="reset-button" onClick={resetDemo}><span className="reset-icon">↻</span> Reset demo</button>
        </div>
      </header>

      <div className={`app-body ${mobileNavOpen ? 'nav-open' : ''}`}>
        <aside className="sidebar">
          <div className="sidebar-label">WORKSPACE</div>
          <button className={`nav-item ${view === 'customer' ? 'active' : ''}`} onClick={() => navigate('customer')}>
            <ShoppingBag size={18} /><span>Customer menu</span><span className="nav-indicator" />
          </button>
          <button className={`nav-item ${view === 'admin' ? 'active' : ''}`} onClick={() => navigate('admin')}>
            <LayoutDashboard size={18} /><span>Admin dashboard</span><span className="nav-indicator" />
          </button>
          <button className={`nav-item ${view === 'kitchen' ? 'active' : ''}`} onClick={() => navigate('kitchen')}>
            <ChefHat size={18} /><span>Kitchen display</span>
            {activeOrders.length > 0 && <span className="nav-count">{activeOrders.length}</span>}
            <span className="nav-indicator" />
          </button>
          <div className="sidebar-rule" />
          <div className="sidebar-label">DEMO WALKTHROUGH</div>
          <div className="guide-card">
            <div className="guide-icon"><Sparkles size={16} /></div>
            <strong>See DineFlow in action</strong>
            <ol>
              <li>Open Customer Menu</li>
              <li>Choose Table 01 &amp; add dishes</li>
              <li>Place a demo order</li>
              <li>View it in Admin Dashboard</li>
              <li>Update status in Kitchen</li>
              <li>Track it back in Customer View</li>
            </ol>
            <button onClick={() => navigate('customer')}>Start walkthrough <ArrowRight size={14} /></button>
          </div>
          <div className="sidebar-footer">
            <div className="avatar">RK</div>
            <div><strong>The Royal Kitchen</strong><span>Owner workspace</span></div>
            <CircleHelp size={17} className="help-icon" />
          </div>
        </aside>

        <main className="main-content">
          {view === 'customer' && (
            <CustomerView
              dishes={visibleDishes}
              allCategories={allCategories}
              category={category}
              setCategory={setCategory}
              query={query}
              setQuery={setQuery}
              table={table}
              setTable={setTable}
              cart={cart}
              cartOpen={() => setCartOpen(true)}
              openDish={openDish}
              placedOrder={placedOrder}
              onTrackOrder={(order) => setPlacedOrder(order)}
              orders={currentBranchOrders}
              branchAddress={branch.address}
              setNotice={setNotice}
            />
          )}
          {view === 'admin' && (
            <AdminView
              page={adminPage}
              setPage={setAdminPage}
              branch={branch}
              orders={currentBranchOrders}
              menu={demo.menu}
              revenue={branchRevenue}
              pending={branchPending}
              completed={completedOrders}
              updateStatus={updateOrderStatus}
              setMenuEditor={setMenuEditor}
              setMenu={(next) => setDemo((current) => ({ ...current, menu: next }))}
              search={menuSearch}
              setSearch={setMenuSearch}
              allCategories={allCategories}
              newCategory={newCategory}
              setNewCategory={setNewCategory}
              addCategory={addCategory}
              setTablePreview={setTablePreview}
              setInvoiceOrder={setInvoiceOrder}
              setWhatsappOrder={setWhatsappOrder}
              deleteMenuItem={deleteMenuItem}
            />
          )}
          {view === 'kitchen' && (
            <KitchenView
              orders={activeOrders}
              updateStatus={updateOrderStatus}
              branchName={branch.name}
            />
          )}
        </main>
      </div>

      {itemOpen && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setItemOpen(null) }}>
          <div className="modal dish-modal">
            <button className="modal-close" aria-label="Close item details" onClick={() => setItemOpen(null)}><X size={20} /></button>
            <img className="dish-modal-image" src={itemOpen.image} alt={itemOpen.name} onError={(event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80' }} />
            <div className="dish-modal-content">
              <div className="eyebrow">{itemOpen.category} <span>·</span> <span className="veg-dot" /> Vegetarian</div>
              <h2>{itemOpen.name}</h2>
              <p>{itemOpen.description}</p>
              <div className="modal-price">{money(itemOpen.price)}</div>
              {itemOpen.addOns.length > 0 && <section className="option-section">
                <h3>Add something extra <span>OPTIONAL</span></h3>
                {itemOpen.addOns.map((addon) => (
                  <label className="addon-row" key={addon.name}>
                    <span>{addon.name}<small>+ {money(addon.price)}</small></span>
                    <input type="checkbox" checked={selectedAddOns.includes(addon.name)} onChange={(event) => setSelectedAddOns((current) => event.target.checked ? [...current, addon.name] : current.filter((name) => name !== addon.name))} />
                  </label>
                ))}
              </section>}
              <label className="field-label" htmlFor="item-note">Special instructions</label>
              <input id="item-note" className="text-input" placeholder="e.g. less spicy, no onion..." value={itemInstructions} onChange={(event) => setItemInstructions(event.target.value)} />
              <div className="modal-actions">
                <QuantityControl value={itemQuantity} onChange={(next) => setItemQuantity(Math.max(1, next))} />
                <button className="primary-button grow" onClick={addDishToCart}>Add to order <span>{money(itemOpen.price * itemQuantity + selectedAddOns.reduce((sum, addon) => sum + (itemOpen.addOns.find((entry) => entry.name === addon)?.price ?? 0), 0) * itemQuantity)}</span></button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="overlay cart-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false) }}>
          <div className="cart-drawer">
            <div className="drawer-heading">
              <div><span className="eyebrow">YOUR TABLE · {String(table).padStart(2, '0')}</span><h2>Your order</h2></div>
              <button className="icon-button" aria-label="Close cart" onClick={() => setCartOpen(false)}><X size={20} /></button>
            </div>
            <div className="cart-lines">
              {cart.length === 0 ? <div className="empty-cart"><ShoppingCart size={34} /><strong>Your cart is waiting</strong><p>Add something delicious from the menu.</p></div> : cart.map((line) => (
                <div className="cart-line" key={line.key}>
                  <div className="cart-line-info"><strong>{line.name}</strong>{line.addOns.map((addon) => <small key={addon.name}>+ {addon.name}</small>)}{line.instructions && <small className="muted">Note: {line.instructions}</small>}<span>{money(line.unitPrice + line.addOns.reduce((sum, addon) => sum + addon.price, 0))}</span></div>
                  <QuantityControl value={line.quantity} onChange={(next) => changeCartQuantity(line.key, next - line.quantity)} />
                </div>
              ))}
            </div>
            {cart.length > 0 && <>
              <label className="field-label" htmlFor="order-note">Note for the kitchen</label>
              <textarea id="order-note" className="text-input" rows={2} placeholder="Anything else we should know?" value={cartInstructions} onChange={(event) => setCartInstructions(event.target.value)} />
              <div className="payment-select">
                <h3>Payment method</h3>
                <label className={`payment-option ${paymentMethod === 'Online (simulated)' ? 'selected' : ''}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'Online (simulated)'} onChange={() => setPaymentMethod('Online (simulated)')} />
                  <WalletCards size={18} /><span><strong>UPI / Online</strong><small>Payment simulated for this demo</small></span><span className="payment-radio" />
                </label>
                <label className={`payment-option ${paymentMethod === 'Cash / Counter' ? 'selected' : ''}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'Cash / Counter'} onChange={() => setPaymentMethod('Cash / Counter')} />
                  <Utensils size={18} /><span><strong>Cash / Counter</strong><small>Pay at the counter</small></span><span className="payment-radio" />
                </label>
              </div>
              <div className="bill-summary">
                <div><span>Subtotal</span><strong>{money(cartSubtotal)}</strong></div>
                <div><span>GST <small>(illustrative 5%)</small></span><strong>{money(cartTax)}</strong></div>
                {cartDiscount > 0 && <div className="discount-line"><span>Demo discount</span><strong>−{money(cartDiscount)}</strong></div>}
                <div className="bill-total"><span>Total</span><strong>{money(cartTotal)}</strong></div>
              </div>
              <button className="primary-button checkout-button" onClick={placeOrder}>Place demo order <ArrowRight size={17} /></button>
              <p className="demo-disclaimer">No real payment is collected. Gateway integrations are not connected.</p>
            </>}
          </div>
        </div>
      )}

      {tablePreview !== null && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setTablePreview(null) }}>
          <div className="modal qr-modal">
            <button className="modal-close" aria-label="Close QR preview" onClick={() => setTablePreview(null)}><X size={20} /></button>
            <span className="eyebrow">TABLE QR · {branch.name}</span>
            <h2>Table {String(tablePreview).padStart(2, '0')}</h2>
            <p>Scan to open the digital menu for this table.</p>
            <div className="qr-frame">
              <QRCodeSVG id={`table-qr-${tablePreview}`} value={`${window.location.origin}/?branch=${branchId}&table=${tablePreview}`} size={210} level="H" includeMargin />
            </div>
            <div className="qr-url">{window.location.origin}/?branch={branchId}&amp;table={tablePreview}</div>
            <button className="primary-button full-button" onClick={() => downloadQr(tablePreview)}><Download size={16} /> Download QR SVG</button>
            <p className="demo-disclaimer">Prototype QR links are for demonstration. Connect a hosted restaurant URL for production use.</p>
          </div>
        </div>
      )}

      {menuEditor !== null && (
        <MenuItemEditor
          item={menuEditor === 'new' ? null : menuEditor}
          categories={allCategories}
          onClose={() => setMenuEditor(null)}
          onSave={saveMenuItem}
        />
      )}

      {invoiceOrder && (
        <div className="overlay invoice-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setInvoiceOrder(null) }}>
          <div className="modal invoice-modal">
            <button className="modal-close no-print" aria-label="Close invoice" onClick={() => setInvoiceOrder(null)}><X size={20} /></button>
            <Invoice order={invoiceOrder} branchName={branch.name} />
            <div className="invoice-actions no-print">
              <span>WhatsApp preview &amp; payment gateway are not connected.</span>
              <button className="primary-button" onClick={printInvoice}><Printer size={16} /> Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}

      {whatsappOrder && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setWhatsappOrder(null) }}>
          <div className="modal whatsapp-modal">
            <button className="modal-close" aria-label="Close WhatsApp preview" onClick={() => setWhatsappOrder(null)}><X size={20} /></button>
            <span className="eyebrow">SIMULATED MESSAGE PREVIEW</span>
            <h2>WhatsApp invoice</h2>
            <p className="whatsapp-warning">WhatsApp is not connected. This is a local preview only.</p>
            <div className="whatsapp-chat">
              <span className="chat-date">TODAY</span>
              <div className="chat-bubble">
                <strong>The Royal Kitchen</strong>
                <p>Thank you for dining with us! Here is your bill summary.</p>
                <div className="chat-invoice"><span>Invoice</span><strong>{whatsappOrder.invoiceId}</strong><span>Order</span><strong>{whatsappOrder.id}</strong><span>Table</span><strong>{String(whatsappOrder.table).padStart(2, '0')}</strong><span>Total</span><strong>{money(whatsappOrder.total)}</strong></div>
                <small>{shortTime(whatsappOrder.createdAt)} · Demo preview</small>
              </div>
            </div>
            <button className="outline-button full-button" onClick={() => setWhatsappOrder(null)}>Close preview</button>
          </div>
        </div>
      )}

      {placedOrder && view === 'customer' && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setPlacedOrder(null) }}>
          <OrderConfirmation order={demo.orders.find((order) => order.id === placedOrder.id) ?? placedOrder} onClose={() => setPlacedOrder(null)} />
        </div>
      )}

      {notice && <div role="status" className="toast"><CheckCircle2 size={17} />{notice}</div>}
      <footer className="app-footer">DineFlow prototype · Sample data only <span>Payments, WhatsApp and backend integrations are not connected.</span></footer>
    </div>
  )
}

function CustomerView({
  dishes,
  allCategories,
  category,
  setCategory,
  query,
  setQuery,
  table,
  setTable,
  cart,
  cartOpen,
  openDish,
  placedOrder,
  onTrackOrder,
  orders,
  branchAddress,
  setNotice,
}: {
  dishes: MenuItem[]
  allCategories: string[]
  category: string
  setCategory: (value: string) => void
  query: string
  setQuery: (value: string) => void
  table: number
  setTable: (value: number) => void
  cart: CartLine[]
  cartOpen: () => void
  openDish: (dish: MenuItem) => void
  placedOrder: Order | null
  onTrackOrder: (order: Order | null) => void
  orders: Order[]
  branchAddress: string
  setNotice: (value: string) => void
}) {
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const latestOrder = orders.find((order) => order.table === table && !['Completed', 'Cancelled'].includes(order.status))
  const activeTracking = placedOrder ?? latestOrder

  return (
    <div className="customer-page">
      <div className="customer-header">
        <div className="restaurant-identity">
        <div className="restaurant-monogram">RK<span>✦</span></div>
        <div><span className="eyebrow">A TASTE OF GUJARAT</span><h1>The Royal Kitchen</h1><p><MapPin size={13} /> {branchAddress}</p></div>
          <span className="open-badge"><span /> OPEN</span>
        </div>
        <div className="customer-toolbar">
          <label className="table-select"><Utensils size={16} /><span>Your table</span><select value={table} onChange={(event) => setTable(Number(event.target.value))}>{Array.from({ length: 20 }, (_, i) => <option key={i + 1} value={i + 1}>Table {String(i + 1).padStart(2, '0')}</option>)}</select><ChevronDown size={14} /></label>
          <button className="customer-cart" onClick={cartOpen}><ShoppingBag size={17} /><span>Your order</span>{cartCount > 0 && <b>{cartCount}</b>}</button>
        </div>
      </div>

      {activeTracking && <button className="tracking-banner" onClick={() => onTrackOrder(activeTracking)}>
        <span className="tracking-live"><span /> ORDER IN PROGRESS</span>
        <strong>{activeTracking.id}</strong><span>Table {String(activeTracking.table).padStart(2, '0')}</span><span className={statusClass(activeTracking.status)}>{activeTracking.status}</span><ArrowRight size={16} />
      </button>}

      <section className="customer-hero">
        <div className="hero-copy"><span className="hero-kicker"><Sparkles size={13} /> MADE WITH THE WARMTH OF HOME</span><h2>Good food.<br /><em>Better together.</em></h2><p>Gather around the table for timeless Indian flavours, made fresh just for you.</p><div className="hero-meta"><span><Clock3 size={15} /> 25–35 min</span><span><span className="green-dot" /> Freshly prepared</span></div></div>
        <div className="hero-photo" role="img" aria-label="Indian thali served at The Royal Kitchen"><div className="hero-sticker"><span>THE ROYAL</span><strong>TABLE</strong><small>EST. 1998</small></div></div>
      </section>

      <div className="menu-heading">
        <div><span className="eyebrow">FROM OUR KITCHEN</span><h2>Explore the menu</h2><p>Thoughtful recipes. Fresh ingredients. A little bit of magic.</p></div>
        <label className="search-field"><Search size={17} /><input placeholder="Find your favourite..." value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></label>
      </div>
      <div className="category-scroller">
        {['All', ...allCategories].map((entry) => <button key={entry} className={`category-chip ${category === entry ? 'selected' : ''}`} onClick={() => setCategory(entry)}>{entry}</button>)}
      </div>

      <div className="menu-section-heading"><h3>{category === 'All' ? 'All-time favourites' : category}<span>{dishes.length} dishes</span></h3><span className="menu-note"><span className="veg-dot" /> Vegetarian</span></div>
      {dishes.length === 0 ? <div className="empty-state"><Search size={24} /><strong>No dishes found</strong><span>Try another search or category.</span></div> : (
        <div className="dish-grid">
          {dishes.map((dish) => <article className={`dish-card ${!dish.available ? 'unavailable' : ''}`} key={dish.id}>
            <button className="dish-photo-button" onClick={() => dish.available && openDish(dish)} aria-label={`View ${dish.name}`}>
              <img src={dish.image} alt={dish.name} loading="lazy" onError={(event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80' }} />
              {dish.isNew && <span className="new-badge"><Sparkles size={11} /> JUST ADDED</span>}
              {!dish.available && <span className="sold-badge">SOLD OUT TODAY</span>}
              <span className="veg-mark"><span /></span>
            </button>
            <div className="dish-card-body"><div className="dish-title-row"><h4>{dish.name}</h4><strong>{money(dish.price)}</strong></div><p>{dish.description}</p><div className="dish-bottom"><span>{dish.category}</span><button disabled={!dish.available} onClick={() => openDish(dish)}>{dish.available ? <><Plus size={14} /> Add</> : 'Unavailable'}</button></div></div>
          </article>)}
        </div>
      )}
      <div className="customer-bottom-note"><span>✦</span> Prepared fresh when you order. Please let our team know about any allergies. <button onClick={() => { setNotice('Your server has been notified. They will be with you shortly.'); }}>Call waiter <Bell size={14} /></button></div>
    </div>
  )
}

function AdminView(props: {
  page: AdminPage
  setPage: (page: AdminPage) => void
  branch: (typeof branches)[number]
  orders: Order[]
  menu: MenuItem[]
  revenue: number
  pending: number
  completed: number
  updateStatus: (id: string, status: OrderStatus) => void
  setMenuEditor: (item: MenuItem | 'new') => void
  setMenu: (menu: MenuItem[]) => void
  search: string
  setSearch: (value: string) => void
  allCategories: string[]
  newCategory: string
  setNewCategory: (value: string) => void
  addCategory: () => void
  setTablePreview: (table: number) => void
  setInvoiceOrder: (order: Order) => void
  setWhatsappOrder: (order: Order) => void
  deleteMenuItem: (item: MenuItem) => void
}) {
  const pages: { id: AdminPage; title: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', title: 'Overview', icon: LayoutDashboard },
    { id: 'menu', title: 'Menu management', icon: MenuIcon },
    { id: 'orders', title: 'Orders', icon: ShoppingBag },
    { id: 'tables', title: 'Tables & QR', icon: QrCode },
    { id: 'invoices', title: 'Invoices', icon: FileText },
  ]
  const completedRevenue = props.orders.filter((order) => order.status !== 'Cancelled').reduce((sum, order) => sum + order.total, 0)
  const popular = props.menu.find((dish) => dish.id === 'paneer-tikka')
  const exportOrders = () => {
    const fields = ['Order ID', 'Table', 'Items', 'Subtotal INR', 'GST INR', 'Discount INR', 'Total INR', 'Payment method', 'Payment status', 'Order status', 'Created at']
    const rows = props.orders.map((order) => [
      order.id,
      String(order.table).padStart(2, '0'),
      order.items.map((item) => `${item.quantity}x ${item.name}`).join('; '),
      String(order.subtotal),
      String(order.tax),
      String(order.discount),
      String(order.total),
      order.paymentMethod,
      order.paymentStatus,
      order.status,
      new Date(order.createdAt).toISOString(),
    ])
    const escapeCell = (value: string) => {
      const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
      return `"${safe.replaceAll('"', '""')}"`
    }
    const csv = [fields, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `dineflow-orders-${props.branch.id}-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <div className="admin-page">
    <div className="view-heading">
      <div><span className="eyebrow">THE ROYAL KITCHEN <span className="heading-dot">/</span> {props.branch.name.toUpperCase()}</span><h1>{pages.find((page) => page.id === props.page)?.title}</h1><p>Here’s what’s happening at your restaurant today.</p></div>
      <div className="heading-actions"><span className="live-label"><span /> Live demo data</span><button className="outline-button" onClick={exportOrders}><Download size={15} /> Export report</button></div>
    </div>
    <div className="admin-tabs">{pages.map(({ id, title, icon: Icon }) => <button key={id} className={props.page === id ? 'selected' : ''} onClick={() => props.setPage(id)}><Icon size={16} />{title}</button>)}</div>
    {props.page === 'overview' && <section className="admin-panel">
      <div className="metric-grid">
        <MetricCard label="Total orders" value={String(props.orders.length)} note="Across this branch" icon={<ShoppingBag size={17} />} trend="+12.8%" />
        <MetricCard label="Today's revenue" value={money(props.revenue)} note="Includes active orders" icon={<WalletCards size={17} />} trend="+8.2%" />
        <MetricCard label="Pending orders" value={String(props.pending)} note="Needs your attention" icon={<Clock3 size={17} />} alert={props.pending > 0} />
        <MetricCard label="Completed orders" value={String(props.completed)} note="Served successfully" icon={<CheckCircle2 size={17} />} trend="+6.4%" />
      </div>
      <div className="dashboard-grid">
        <section className="panel chart-panel"><div className="panel-title"><div><h2>Revenue overview</h2><p>Sales performance for the past 7 days</p></div><span className="period-button">This week <ChevronDown size={14} /></span></div><div className="chart-summary"><strong>{money(Math.round(completedRevenue * 2.4))}</strong><span className="trend-positive"><ArrowUpRight size={14} /> 14.6%</span><small>vs. previous week</small></div><div className="chart-wrap"><Suspense fallback={<div className="chart-loading">Loading sales chart…</div>}><RevenueChart /></Suspense></div></section>
        <section className="panel popular-panel"><div className="panel-title"><div><h2>Popular dishes</h2><p>Your guests’ top picks</p></div><Flame size={18} className="accent-icon" /></div>{[popular, props.menu.find((dish) => dish.id === 'butter-paneer'), props.menu.find((dish) => dish.id === 'gujarati-thali'), props.menu.find((dish) => dish.id === 'masala-dosa')].filter((dish): dish is MenuItem => Boolean(dish)).map((dish, index) => <div className="popular-row" key={dish.id}><span className="popular-rank">0{index + 1}</span><img src={dish.image} alt="" /><div><strong>{dish.name}</strong><small>{dish.category}</small></div><b>{[48, 36, 31, 24][index]}<small> orders</small></b></div>)}</section>
      </div>
      <section className="panel recent-orders"><div className="panel-title"><div><h2>Recent orders</h2><p>Latest activity from {props.branch.name}</p></div><button className="text-button" onClick={() => props.setPage('orders')}>View all <ArrowRight size={14} /></button></div><OrderTable orders={props.orders.slice(0, 5)} updateStatus={props.updateStatus} setInvoiceOrder={props.setInvoiceOrder} compact /></section>
      <div className="dashboard-footnote"><span><MenuIcon size={16} /> <strong>{props.menu.length}</strong> menu items available</span><span><span className="veg-dot" /> {props.menu.filter((dish) => dish.available).length} currently available</span><span>Demo figures are illustrative</span></div>
    </section>}
    {props.page === 'menu' && <section className="panel management-panel">
      <div className="panel-title"><div><h2>Menu catalogue</h2><p>Changes here appear on the customer menu instantly.</p></div><button className="primary-button" onClick={() => props.setMenuEditor('new')}><Plus size={16} /> Add new item</button></div>
      <div className="menu-management-tools"><label className="search-field small-search"><Search size={16} /><input placeholder="Search menu..." value={props.search} onChange={(event) => props.setSearch(event.target.value)} /></label><div className="category-add"><input className="text-input" placeholder="Add a category" value={props.newCategory} onChange={(event) => props.setNewCategory(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') props.addCategory() }} /><button className="outline-button" onClick={props.addCategory}><Plus size={15} /> Add category</button></div></div>
      <div className="category-manage-list">{props.allCategories.map((entry) => <span key={entry}>{entry}</span>)}</div>
      <div className="menu-admin-list">{props.menu.filter((dish) => `${dish.name} ${dish.category}`.toLowerCase().includes(props.search.toLowerCase())).map((dish) => <div className="menu-admin-row" key={dish.id}>
        <img src={dish.image} alt="" onError={(event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=300&q=75' }} />
        <div className="menu-admin-name"><strong>{dish.name} {dish.isNew && <span className="new-mini">NEW</span>}</strong><span>{dish.category} · {dish.vegetarian ? 'Vegetarian' : 'Non-vegetarian'}</span><small>{dish.description}</small></div>
        <strong className="menu-price">{money(dish.price)}</strong>
        <label className="availability-switch"><input type="checkbox" checked={dish.available} onChange={(event) => props.setMenu(props.menu.map((entry) => entry.id === dish.id ? { ...entry, available: event.target.checked } : entry))} /><span /><small>{dish.available ? 'Available' : 'Unavailable'}</small></label>
        <button className="outline-button edit-button" onClick={() => props.setMenuEditor(dish)}>Edit</button>
        <button className="icon-button danger-icon" aria-label={`Delete ${dish.name}`} onClick={() => props.deleteMenuItem(dish)}><X size={17} /></button>
      </div>)}</div>
    </section>}
    {props.page === 'orders' && <section className="panel management-panel"><div className="panel-title"><div><h2>Order management</h2><p>Monitor each ticket and keep service moving.</p></div><span className="order-count">{props.orders.length} orders</span></div><div className="orders-toolbar"><span className="live-label"><span /> Updates sync across all views</span></div><OrderTable orders={props.orders} updateStatus={props.updateStatus} setInvoiceOrder={props.setInvoiceOrder} /></section>}
    {props.page === 'tables' && <section className="management-panel"><div className="panel-title"><div><h2>Tables &amp; QR codes</h2><p>One scan takes guests straight to their table-specific menu.</p></div><span className="live-label"><span /> 20 tables configured</span></div><div className="table-grid">{Array.from({ length: 20 }, (_, index) => {
      const tableNumber = index + 1
      const order = props.orders.find((entry) => entry.table === tableNumber && !['Completed', 'Cancelled'].includes(entry.status))
      return <div className={`table-card ${order ? 'table-occupied' : ''}`} key={tableNumber}><div className="table-number"><span>TABLE</span><strong>{String(tableNumber).padStart(2, '0')}</strong></div><span className={`table-availability ${order ? 'occupied' : ''}`}><i />{order ? 'Order in progress' : 'Available'}</span>{order && <small>{order.id} · {order.status}</small>}<button className="outline-button" onClick={() => props.setTablePreview(tableNumber)}><QrCode size={15} /> View QR</button></div>
    })}</div></section>}
    {props.page === 'invoices' && <section className="panel management-panel"><div className="panel-title"><div><h2>Digital invoices</h2><p>Print or save a customer-ready itemized bill as PDF.</p></div><FileText size={19} className="muted-icon" /></div><OrderTable orders={props.orders} updateStatus={props.updateStatus} setInvoiceOrder={props.setInvoiceOrder} setWhatsappOrder={props.setWhatsappOrder} invoiceOnly /></section>}
  </div>
}

function MetricCard({ label, value, note, icon, trend, alert }: { label: string; value: string; note: string; icon: React.ReactNode; trend?: string; alert?: boolean }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><i>{icon}</i></div><strong className="metric-value">{value}</strong><div className="metric-foot">{trend ? <span className="trend-positive"><ArrowUpRight size={13} /> {trend}</span> : alert ? <span className="trend-alert"><ArrowDownRight size={13} /> Action needed</span> : <span className="metric-neutral">—</span>}<small>{note}</small></div></div>
}

function OrderTable({ orders, updateStatus, setInvoiceOrder, setWhatsappOrder, compact = false, invoiceOnly = false }: { orders: Order[]; updateStatus: (id: string, status: OrderStatus) => void; setInvoiceOrder: (order: Order) => void; setWhatsappOrder?: (order: Order) => void; compact?: boolean; invoiceOnly?: boolean }) {
  if (!orders.length) return <div className="empty-state"><ShoppingBag size={25} /><strong>No orders yet</strong><span>New customer orders will show here.</span></div>
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>ORDER</th><th>TABLE</th><th>ITEMS</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th><th>{invoiceOnly ? 'INVOICE' : 'TIME / ACTION'}</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong className="order-id">{order.id}</strong><small>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</small></td><td>Table {String(order.table).padStart(2, '0')}</td><td className="order-item-cell">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}</td><td><strong>{money(order.total)}</strong></td><td><span className={`payment-status ${order.paymentStatus.includes('Paid') ? 'paid' : ''}`}>{order.paymentStatus}</span><small>{order.paymentMethod === 'Online (simulated)' ? 'UPI / Online' : 'Cash / Counter'}</small></td><td><span className={statusClass(order.status)}>{order.status}</span></td><td>{invoiceOnly ? <div className="invoice-row-actions"><button className="outline-button invoice-open" onClick={() => setInvoiceOrder(order)}><FileText size={14} /> Open</button>{setWhatsappOrder && <button className="icon-button whatsapp-open" aria-label={`Preview WhatsApp invoice for ${order.id}`} title="WhatsApp preview" onClick={() => setWhatsappOrder(order)}><MessageCircle size={15} /></button>}</div> : <div className="order-actions"><small>{shortTime(order.createdAt)}</small>{!compact && <select aria-label={`Update status for ${order.id}`} value={order.status} onChange={(event) => updateStatus(order.id, event.target.value as OrderStatus)}>{['Pending', 'Accepted', 'Preparing', 'Ready', 'Served', 'Completed', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select>}{compact && <button className="row-arrow" aria-label="View order" onClick={() => setInvoiceOrder(order)}><ChevronRight size={16} /></button>}</div>}</td></tr>)}</tbody></table></div>
}

function KitchenView({ orders, updateStatus, branchName }: { orders: Order[]; updateStatus: (id: string, status: OrderStatus) => void; branchName: string }) {
  const [filter, setFilter] = useState<'all' | 'urgent'>('all')
  const [now, setNow] = useState(0)
  const [clock, setClock] = useState('')
  useEffect(() => {
    const updateClock = () => {
      const current = new Date()
      setNow(current.getTime())
      setClock(`${current.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} · ${current.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}`)
    }
    updateClock()
    const interval = window.setInterval(updateClock, 60_000)
    return () => window.clearInterval(interval)
  }, [])
  const shown = orders.filter((order) => filter === 'all' || ['Pending', 'Accepted'].includes(order.status))
  return <div className="kitchen-page">
    <div className="kitchen-heading"><div><span className="eyebrow">KITCHEN DISPLAY SYSTEM <span className="heading-dot">/</span> {branchName.toUpperCase()}</span><h1>Good service starts here.</h1><p>Live order queue · Updates sync with Admin and Customer views</p></div><div className="kitchen-clock"><span className="live-label"><span /> LIVE</span><strong>{clock.split(' · ')[0]}</strong><small>{clock.split(' · ')[1]}</small></div></div>
    <div className="kitchen-stats"><div><span>ACTIVE TICKETS</span><strong>{orders.length.toString().padStart(2, '0')}</strong></div><div><span>WAITING</span><strong>{orders.filter((order) => order.status === 'Pending').length.toString().padStart(2, '0')}</strong></div><div><span>IN PREPARATION</span><strong>{orders.filter((order) => order.status === 'Preparing').length.toString().padStart(2, '0')}</strong></div><div><span>READY TO SERVE</span><strong>{orders.filter((order) => order.status === 'Ready').length.toString().padStart(2, '0')}</strong></div></div>
    <div className="kitchen-toolbar"><div><h2>Order queue <span>{shown.length}</span></h2><p>Newest orders are shown first</p></div><div className="segmented-control"><button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>All active</button><button className={filter === 'urgent' ? 'selected' : ''} onClick={() => setFilter('urgent')}>Needs attention</button></div></div>
    {shown.length === 0 ? <div className="empty-state kitchen-empty"><CheckCircle2 size={27} /><strong>Kitchen is all caught up</strong><span>New orders will appear here as soon as guests place them.</span></div> : <div className="ticket-grid">{shown.map((order) => {
      const next = statusFlow[statusFlow.indexOf(order.status) + 1]
      const age = Math.max(0, Math.floor((now - new Date(order.createdAt).getTime()) / 60_000))
      return <article className={`ticket-card ticket-${order.status.toLowerCase()}`} key={order.id}><div className="ticket-header"><div><span className="ticket-label">ORDER</span><strong>{order.id}</strong></div><span className={statusClass(order.status)}>{order.status}</span></div><div className="ticket-meta"><span><Utensils size={14} /> Table {String(order.table).padStart(2, '0')}</span><span className={age >= 15 ? 'time-overdue' : ''}><Clock3 size={14} /> {age === 0 ? 'Just now' : `${age} min ago`}</span></div><div className="ticket-items">{order.items.map((item, index) => <div className="ticket-item" key={`${item.itemId}-${index}`}><strong><b>{item.quantity}×</b> {item.name}</strong>{item.addOns.map((addon) => <small key={addon.name}>+ {addon.name}</small>)}{item.instructions && <span className="kitchen-note">Note: {item.instructions}</span>}</div>)}</div>{order.items.some((item) => item.instructions) && <div className="special-instructions"><span>CHEF'S NOTE</span><p>{order.items.map((item) => item.instructions).filter(Boolean).join(' · ')}</p></div>}<div className="ticket-footer"><span>{order.paymentMethod === 'Cash / Counter' ? 'Pay at counter' : 'Paid · simulated'}</span>{next ? <button className={`kitchen-action ${order.status === 'Pending' ? 'accept' : ''}`} onClick={() => updateStatus(order.id, next)}>{order.status === 'Pending' ? 'Accept order' : next === 'Completed' ? 'Complete order' : `Mark ${next}`}<ArrowRight size={15} /></button> : <span className="done-tag"><Check size={14} /> Completed</span>}</div></article>
    })}</div>}
    <p className="kitchen-disclaimer">This is a demo kitchen board. Orders are stored only in this browser.</p>
  </div>
}

function QuantityControl({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return <div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => onChange(Math.max(0, value - 1))}><Minus size={13} /></button><strong>{value}</strong><button aria-label="Increase quantity" onClick={() => onChange(value + 1)}><Plus size={13} /></button></div>
}

function OrderConfirmation({ order, onClose }: { order: Order; onClose: () => void }) {
  const currentIndex = statusFlow.indexOf(order.status)
  const steps = ['Accepted', 'Preparing', 'Ready', 'Served']
  return <div className="modal confirmation-modal">
    <button className="modal-close" aria-label="Close order tracking" onClick={onClose}><X size={20} /></button>
    <div className="confirmation-icon"><Check size={27} /></div><span className="eyebrow">ORDER SENT TO THE KITCHEN</span><h2>Thank you for<br />dining with us.</h2><p className="confirm-order-number">Order <strong>{order.id}</strong> · Table {String(order.table).padStart(2, '0')}</p>
    <div className="confirm-status"><span className={statusClass(order.status)}>{order.status}</span><p>{order.status === 'Pending' ? 'Your order is in the queue. We’ll start preparing it shortly.' : `Your order is currently ${order.status.toLowerCase()}.`}</p></div>
    <div className="tracking-steps">{steps.map((step, index) => {
      const complete = currentIndex > index
      const active = currentIndex === index
      return <div className={`tracking-step ${complete ? 'complete' : ''} ${active ? 'current' : ''}`} key={step}><span>{complete ? <Check size={13} /> : index + 1}</span><small>{step}</small></div>
    })}</div>
    <div className="confirm-total"><span>{order.items.reduce((sum, line) => sum + line.quantity, 0)} items · {order.paymentStatus}</span><strong>{money(order.total)}</strong></div>
    <p className="demo-disclaimer">Payment and order tracking are simulated for this prototype.</p>
    <button className="primary-button full-button" onClick={onClose}>Back to menu <ArrowRight size={16} /></button>
  </div>
}

function MenuItemEditor({ item, categories: itemCategories, onClose, onSave }: { item: MenuItem | null; categories: string[]; onClose: () => void; onSave: (item: MenuItem) => void }) {
  const [name, setName] = useState(item?.name ?? '')
  const [category, setCategory] = useState(item?.category ?? itemCategories[0] ?? 'Starters')
  const [description, setDescription] = useState(item?.description ?? '')
  const [price, setPrice] = useState(String(item?.price ?? ''))
  const [image, setImage] = useState(item?.image ?? '')
  const [available, setAvailable] = useState(item?.available ?? true)
  const [isNew, setIsNew] = useState(item?.isNew ?? false)
  const [vegetarian, setVegetarian] = useState(item?.vegetarian ?? true)
  const [addons, setAddons] = useState(item?.addOns.map((addon) => `${addon.name}|${addon.price}`).join(', ') ?? '')
  const [error, setError] = useState('')
  const chooseImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 1_500_000) {
      setError('Choose an image file smaller than 1.5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result)
        setError('')
      }
    }
    reader.onerror = () => setError('Unable to read that image file.')
    reader.readAsDataURL(file)
  }
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedPrice = Number(price)
    if (!name.trim() || !description.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Add a name, description and a valid price to continue.')
      return
    }
    const addOns = addons.split(',').map((entry) => entry.trim()).filter(Boolean).map((entry) => {
      const [addonName, addonPrice] = entry.split('|')
      return { name: addonName.trim(), price: Math.max(0, Number(addonPrice) || 0) }
    })
    onSave({
      id: item?.id ?? `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      name: name.trim(),
      category,
      description: description.trim(),
      price: parsedPrice,
      image: image.trim() || 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80',
      available,
      isNew,
      vegetarian,
      addOns,
    })
  }
  return <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="modal editor-modal" onSubmit={submit}>
    <button className="modal-close" type="button" aria-label="Close editor" onClick={onClose}><X size={20} /></button><span className="eyebrow">MENU MANAGEMENT</span><h2>{item ? 'Edit menu item' : 'Add a menu item'}</h2><p>Update your catalogue; changes are instantly reflected on the customer menu.</p>
    <div className="editor-grid"><label className="field-label">Dish name<input className="text-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Paneer Tikka" /></label><label className="field-label">Category<select className="text-input" value={category} onChange={(event) => setCategory(event.target.value)}>{itemCategories.map((entry) => <option key={entry}>{entry}</option>)}</select></label><label className="field-label span-two">Description<textarea className="text-input" rows={2} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="A short, appetizing description" /></label><label className="field-label">Price (INR)<input className="text-input" type="number" min="1" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="299" /></label><label className="field-label">Image URL<input className="text-input" value={image.startsWith('data:') ? 'Uploaded image selected' : image} onChange={(event) => setImage(event.target.value)} placeholder="Paste an image URL" /><input className="image-upload" type="file" accept="image/*" onChange={chooseImage} /></label><label className="field-label span-two">Add-ons <small>(separate with commas; format: name|price)</small><input className="text-input" value={addons} onChange={(event) => setAddons(event.target.value)} placeholder="Extra chutney|20, Garlic naan|65" /></label></div>
    <div className="editor-toggles"><label><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} /> Available to order</label><label><input type="checkbox" checked={isNew} onChange={(event) => setIsNew(event.target.checked)} /> Show NEW badge</label><label><input type="checkbox" checked={vegetarian} onChange={(event) => setVegetarian(event.target.checked)} /> Vegetarian</label></div>
    {error && <p className="form-error">{error}</p>}<div className="editor-actions"><button type="button" className="outline-button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit"><Check size={15} /> Save item</button></div>
  </form></div>
}

function Invoice({ order, branchName }: { order: Order; branchName: string }) {
  return <div className="invoice-content">
    <div className="invoice-brand"><div className="restaurant-monogram small-monogram">RK<span>✦</span></div><div><strong>The Royal Kitchen</strong><span>{branchName} · Ahmedabad, Gujarat</span><small>Thank you for dining with us</small></div><span className="invoice-stamp">TAX INVOICE<br /><b>DEMO</b></span></div>
    <div className="invoice-title"><div><span className="eyebrow">INVOICE</span><h2>{order.invoiceId}</h2></div><span className={statusClass(order.status)}>{order.status}</span></div>
    <div className="invoice-meta"><div><span>ORDER NUMBER</span><strong>{order.id}</strong></div><div><span>TABLE</span><strong>{String(order.table).padStart(2, '0')}</strong></div><div><span>DATE &amp; TIME</span><strong>{new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</strong></div></div>
    <div className="invoice-items"><div className="invoice-item-head"><span>ITEM</span><span>QTY</span><span>PRICE</span></div>{order.items.map((item, index) => <div className="invoice-item" key={`${item.itemId}-${index}`}><div><strong>{item.name}</strong>{item.addOns.map((addon) => <small key={addon.name}>+ {addon.name} · {money(addon.price)}</small>)}</div><span>{item.quantity}</span><strong>{money(item.quantity * (item.unitPrice + item.addOns.reduce((sum, addon) => sum + addon.price, 0)))}</strong></div>)}</div>
    <div className="invoice-totals"><div><span>Subtotal</span><strong>{money(order.subtotal)}</strong></div><div><span>GST <small>(illustrative 5%)</small></span><strong>{money(order.tax)}</strong></div><div><span>Discount</span><strong>−{money(order.discount)}</strong></div><div className="invoice-grand-total"><span>Grand total</span><strong>{money(order.total)}</strong></div></div>
    <div className="invoice-payment"><span>PAYMENT METHOD</span><strong>{order.paymentMethod}</strong><span>PAYMENT STATUS</span><strong>{order.paymentStatus}</strong></div>
    <div className="invoice-bottom-note">This invoice is generated by a demonstration prototype. GST and payment details are illustrative only.</div>
  </div>
}

export default App
