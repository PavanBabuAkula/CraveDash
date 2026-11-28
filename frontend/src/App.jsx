
import { useEffect, useState } from 'react'
import './App.css'

const API = '/api'

const restaurantImages = {
  'Pizza Palace':
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&auto=format&fit=crop',
  BurgerHub:
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&auto=format&fit=crop',
  'Hyderabad Biryani House':
    'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=900&auto=format&fit=crop',
  'Pasta Corner':
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&auto=format&fit=crop',
}

const fallbackImage =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&auto=format&fit=crop'

const foodImages = {
  'Margherita Pizza':
    'https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700&auto=format&fit=crop',
  'Farmhouse Pizza':
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&auto=format&fit=crop',
  'Paneer Tikka Pizza':
    'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700&auto=format&fit=crop',
  'Garlic Bread':
    'https://images.unsplash.com/photo-1619531040574-6c6a207c6b8b?w=700&auto=format&fit=crop',
  'French Fries':
    'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700&auto=format&fit=crop',

  'Classic Chicken Burger':
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&auto=format&fit=crop',
  'Crispy Veg Burger':
    'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=700&auto=format&fit=crop',
  'Double Cheese Burger':
    'https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=700&auto=format&fit=crop',
  'Peri Peri Fries':
    'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=700&auto=format&fit=crop',
  'Chocolate Milkshake':
    'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=700&auto=format&fit=crop',

  'Chicken Dum Biryani':
    'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700&auto=format&fit=crop',
  'Chicken 65 Biryani':
    'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=700&auto=format&fit=crop',
  'Mutton Biryani':
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=700&auto=format&fit=crop',
  'Veg Dum Biryani':
    'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=700&auto=format&fit=crop',
  'Double Ka Meetha':
    'https://images.unsplash.com/photo-1605190797491-9e1c7c7c7f4c?w=700&auto=format&fit=crop',

  'Alfredo White Sauce Pasta':
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700&auto=format&fit=crop',
  'Arrabbiata Red Sauce Pasta':
    'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=700&auto=format&fit=crop',
  'Pink Sauce Pasta':
    'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=700&auto=format&fit=crop',
  'Cheesy Macaroni':
    'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=700&auto=format&fit=crop',
}

function getRestaurantImage(name = '') {
  return restaurantImages[name] || fallbackImage
}

function getFoodImage(item = {}) {
  return foodImages[item.name] || fallbackImage
}

function App() {
  const [token, setToken] = useState(
    localStorage.getItem('cravedash_token') || ''
  )

  const [username, setUsername] = useState(
    localStorage.getItem('cravedash_user') || ''
  )

  const [page, setPage] = useState('restaurants')
  const [authMode, setAuthMode] = useState('login')
  const [form, setForm] = useState({ username: '', password: '' })

  const [restaurants, setRestaurants] = useState([])
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [menu, setMenu] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])

  const [restaurantSearch, setRestaurantSearch] = useState('')
  const [menuCategory, setMenuCategory] = useState('All')

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function request(url, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    }

    const response = await fetch(`${API}${url}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => null)

    if (response.status === 401) {
      logout()
      throw new Error('Session expired. Please log in again.')
    }

    if (!response.ok) {
      throw new Error(data?.message || `Request failed (${response.status})`)
    }

    return data
  }

  useEffect(() => {
    if (token) loadRestaurants()
  }, [token])

  async function authenticate(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const endpoint =
        authMode === 'login' ? '/auth/login' : '/auth/register'

      const data = await request(endpoint, {
        method: 'POST',
        body: JSON.stringify(form),
      })

      if (authMode === 'register') {
        setMessage('Registration successful! Please log in.')
        setAuthMode('login')
        setForm({ username: form.username, password: '' })
      } else {
        localStorage.setItem('cravedash_token', data.token)
        localStorage.setItem('cravedash_user', form.username)

        setUsername(form.username)
        setToken(data.token)
        setMessage('Welcome to CraveDash!')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('cravedash_token')
    localStorage.removeItem('cravedash_user')

    setToken('')
    setUsername('')
    setRestaurants([])
    setMenu([])
    setCart([])
    setOrders([])
    setSelectedRestaurant(null)
    setRestaurantSearch('')
    setMenuCategory('All')
    setPage('restaurants')
  }

  async function loadRestaurants() {
    setLoading(true)
    setError('')

    try {
      const data = await request('/restaurants')
      setRestaurants(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredRestaurants = restaurants.filter(restaurant => {
    const search = restaurantSearch.toLowerCase()

    return (
      restaurant.name?.toLowerCase().includes(search) ||
      restaurant.address?.toLowerCase().includes(search)
    )
  })

  async function openRestaurant(restaurant) {
    setSelectedRestaurant(restaurant)
    setMenuCategory('All')
    setPage('menu')
    setLoading(true)
    setError('')

    try {
      const data = await request(`/restaurants/${restaurant.id}/menu`)
      setMenu(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const categories = [
    'All',
    ...new Set(menu.map(item => item.category).filter(Boolean)),
  ]

  const filteredMenu =
    menuCategory === 'All'
      ? menu
      : menu.filter(item => item.category === menuCategory)

  function addToCart(item) {
    if (
      cart.length > 0 &&
      cart[0].restaurantId !== item.restaurantId
    ) {
      setError('Please finish or clear your current restaurant cart first.')
      return
    }

    setError('')

    setCart(current => {
      const existing = current.find(line => line.id === item.id)

      if (existing) {
        return current.map(line =>
          line.id === item.id
            ? { ...line, quantity: line.quantity + 1 }
            : line
        )
      }

      return [...current, { ...item, quantity: 1 }]
    })

    setMessage(`${item.name} added to cart!`)
  }

  function changeQuantity(id, amount) {
    setCart(current =>
      current
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  const cartRestaurant = restaurants.find(
    restaurant => restaurant.id === cart[0]?.restaurantId
  )

  async function placeOrder() {
    if (!cart.length) return

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const data = await request('/orders', {
        method: 'POST',
        body: JSON.stringify({
          restaurantId: cart[0].restaurantId,
          items: cart.map(item => ({
            itemId: item.id,
            quantity: item.quantity,
          })),
        }),
      })

      setCart([])
      setMessage(
        `Order #${data.id} placed successfully! Payment: ${data.status}`
      )

      setPage('orders')
      await loadOrders()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadOrders() {
    setLoading(true)
    setError('')

    try {
      const data = await request('/orders')
      setOrders(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function trackOrders() {
    setPage('orders')
    await loadOrders()
  }

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand-logo">🍔 CraveDash</div>
          <p className="tagline">Good food. Great mood.</p>

          <h2>
            {authMode === 'login'
              ? 'Welcome back!'
              : 'Create your account'}
          </h2>

          <p className="muted">
            {authMode === 'login'
              ? 'Log in to order your favourite food.'
              : 'Join CraveDash and discover great food.'}
          </p>

          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}

          <form onSubmit={authenticate}>
            <label>Username</label>
            <input
              value={form.username}
              onChange={e =>
                setForm({ ...form, username: e.target.value })
              }
              placeholder="Enter username"
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e =>
                setForm({ ...form, password: e.target.value })
              }
              placeholder="Enter password"
              minLength={6}
              required
            />

            <button className="primary-btn full" disabled={loading}>
              {loading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Login'
                  : 'Register'}
            </button>
          </form>

          <p className="switch-auth">
            {authMode === 'login'
              ? "Don't have an account?"
              : 'Already registered?'}

            <button
              className="link-btn"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login')
                setError('')
                setMessage('')
              }}
            >
              {authMode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand-logo">🍔 CraveDash</div>

        <nav>
          <button
            onClick={() => {
              setPage('restaurants')
              loadRestaurants()
            }}
          >
            Restaurants
          </button>

          <button onClick={() => setPage('cart')}>
            Cart ({cartCount})
          </button>

          <button onClick={trackOrders}>My Orders</button>
        </nav>

        <div className="user-area">
          <span>Hi, {username}</span>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert error">
            {error}
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {message && (
          <div className="alert success">
            {message}
            <button onClick={() => setMessage('')}>×</button>
          </div>
        )}

        {page === 'restaurants' && (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow">WELCOME TO CRAVEDASH</p>
                <h1>Hungry? We've got you covered.</h1>
                <p>
                  Discover restaurants and order your favourite meals.
                </p>
              </div>

              <div className="hero-icon">🍕</div>
            </section>

            <section className="section">
              <h2>Explore Restaurants</h2>
              <p>Find something delicious for your next meal.</p>

              <input
                className="search-input"
                type="search"
                placeholder="Search restaurants by name or location..."
                value={restaurantSearch}
                onChange={e => setRestaurantSearch(e.target.value)}
              />

              {loading ? (
                <p>Loading restaurants...</p>
              ) : (
                <div className="restaurant-grid">
                  {filteredRestaurants.map(restaurant => (
                    <div className="restaurant-card" key={restaurant.id}>
                      <img
                        className="food-image"
                        src={getRestaurantImage(restaurant.name)}
                        alt={restaurant.name}
                        loading="lazy"
                        onError={e => {
                          e.currentTarget.src = fallbackImage
                        }}
                      />

                      <div className="card-content">
                        <h3>{restaurant.name}</h3>
                        <p>{restaurant.address}</p>

                        <button
                          className="primary-btn"
                          onClick={() => openRestaurant(restaurant)}
                        >
                          View Menu →
                        </button>
                      </div>
                    </div>
                  ))}

                  {!filteredRestaurants.length && (
                    <p>No matching restaurants found. Try another search.</p>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {page === 'menu' && selectedRestaurant && (
          <section className="section">
            <button
              className="back-btn"
              onClick={() => setPage('restaurants')}
            >
              ← Back to restaurants
            </button>

            <h1>{selectedRestaurant.name}</h1>
            <p className="muted">{selectedRestaurant.address}</p>
            <h2>Our Menu</h2>

            {!loading && menu.length > 0 && (
              <div className="category-filters">
                {categories.map(category => (
                  <button
                    key={category}
                    className={`filter-btn ${
                      menuCategory === category ? 'active' : ''
                    }`}
                    onClick={() => setMenuCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <p>Loading menu...</p>
            ) : (
              <div className="menu-grid">
                {filteredMenu.map(item => (
                  <div className="menu-card" key={item.id}>
                    <img
                      className="menu-photo"
                      src={getFoodImage(item)}
                      alt={item.name}
                      loading="lazy"
                      onError={e => {
                        e.currentTarget.src = fallbackImage
                      }}
                    />

                    <div className="menu-info">
                      <span className="category">{item.category}</span>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      <strong>₹{item.price}</strong>

                      {item.available ? (
                        <button
                          className="primary-btn"
                          onClick={() => addToCart(item)}
                        >
                          Add to Cart
                        </button>
                      ) : (
                        <span className="unavailable">
                          Currently unavailable
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {!menu.length && <p>No menu items available.</p>}

                {menu.length > 0 && !filteredMenu.length && (
                  <p>No items in this category.</p>
                )}
              </div>
            )}
          </section>
        )}

        {page === 'cart' && (
          <section className="section narrow">
            <h1>Your Cart 🛒</h1>

            {cart.length === 0 ? (
              <div>
                <p>Your cart is empty. Explore restaurants to add food.</p>
                <button
                  className="primary-btn"
                  onClick={() => setPage('restaurants')}
                >
                  Explore Restaurants
                </button>
              </div>
            ) : (
              <div className="checkout-card">
                <div className="checkout-heading">
                  <div>
                    <span className="eyebrow">ORDER SUMMARY</span>
                    <h2>{cartRestaurant?.name || 'Your order'}</h2>
                  </div>

                  <button
                    className="link-btn"
                    onClick={() => setCart([])}
                  >
                    Clear Cart
                  </button>
                </div>

                <p className="muted">
                  {cartCount} item{cartCount !== 1 ? 's' : ''} in your cart
                </p>

                <div className="checkout-items">
                  {cart.map(item => (
                    <div className="cart-item" key={item.id}>
                      <div>
                        <h3>{item.name}</h3>
                        <p>₹{item.price} each</p>
                      </div>

                      <div className="quantity">
                        <button onClick={() => changeQuantity(item.id, -1)}>
                          −
                        </button>
                        <strong>{item.quantity}</strong>
                        <button onClick={() => changeQuantity(item.id, 1)}>
                          +
                        </button>
                      </div>

                      <strong>
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="checkout-total">
                  <div>
                    <span>Subtotal</span>
                    <strong>₹{total.toFixed(2)}</strong>
                  </div>

                  <div>
                    <span>Delivery fee</span>
                    <strong>₹0.00</strong>
                  </div>

                  <div className="cart-total">
                    <span>Grand Total</span>
                    <strong>₹{total.toFixed(2)}</strong>
                  </div>
                </div>

                <p className="muted">
                  This project uses a simulated payment through the Payment
                  Service. No real money will be charged.
                </p>

                <button
                  className="primary-btn full"
                  disabled={loading}
                  onClick={placeOrder}
                >
                  {loading
                    ? 'Placing order...'
                    : `Confirm Order · ₹${total.toFixed(2)}`}
                </button>
              </div>
            )}
          </section>
        )}

        {page === 'orders' && (
          <section className="section">
            <h1>My Orders</h1>

            <button className="back-btn" onClick={loadOrders}>
              ↻ Refresh orders
            </button>

            {loading ? (
              <p>Loading orders...</p>
            ) : (
              <div className="orders-list">
                {orders.map(order => (
                  <div className="order-card" key={order.id}>
                    <div>
                      <span className="category">ORDER #{order.id}</span>
                      <h3>Restaurant #{order.restaurantId}</h3>
                      <p>
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleString()
                          : ''}
                      </p>
                    </div>

                    <div className="order-details">
                      <strong>
                        ₹{Number(order.totalAmount).toFixed(2)}
                      </strong>

                      <span
                        className={`status ${String(
                          order.status
                        ).toLowerCase()}`}
                      >
                        {order.status}
                      </span>

                      <small>
                        Payment ID: {order.paymentId ?? 'N/A'}
                      </small>
                    </div>
                  </div>
                ))}

                {!orders.length && <p>No orders found.</p>}
              </div>
            )}
          </section>
        )}
      </main>

      <footer>
        <strong>🍔 CraveDash</strong>
        <p>Good food. Great mood. © 2026 CraveDash</p>
      </footer>
    </div>
  )
}

export default App
