# EasyShop

EasyShop is a simple e-commerce website built with React and Redux. Users can view products, manage the product list, and add products to a cart.

## Features

- View 20 sample products.
- Open a page to see product details.
- Sort products by price and remove the sorting.
- Add, edit, and delete products.
- Add products to the cart and change their quantities.
- See the total number of cart items and the total price.
- See success and error messages.
- Keep product and cart changes after refreshing the page.

## Technologies Used

- React and Vite
- JavaScript and JSX
- Redux Toolkit and React Redux
- React Router
- Fetch API
- CSS
- localStorage
- Node.js and a local demo API

## Folder Structure


easyshop/
├── public/
│   └── images/          Sample product images
├── src/
│   ├── components/      Reusable components
│   ├── pages/           Website pages
│   ├── redux/           Redux store and slices
│   ├── App.jsx          Routes and notifications
│   ├── App.css          Website styles
│   ├── index.css        Basic styles
│   └── main.jsx         App entry point
├── db.json              Sample products
├── demoApi.js           Local demo API
├── vite.config.js       Vite configuration
├── package.json         Project packages and commands
└── README.md


## How to Run

You need Node.js 22.12 or newer.

1. Open a terminal in the `easyshop` folder.
2. Install the packages:

   
   npm install


3. Start the project:

   
   npm run dev


4. Open the address shown in the terminal, usually
   `http://localhost:5173`.

## How the Demo API Works

The local demo API runs when Vite starts. It reads the initial products from `db.json` and sends them to the React app.

The API simulates adding, editing, and deleting products. The app saves these changes in the browser's localStorage, so they remain after refreshing.

## How Redux Is Used

- `store.js` sets up Redux and saves data to localStorage.
- `productSlice.js` manages products, loading, errors, and sorting.
- `cartSlice.js` manages cart items and quantities.
- Components use `useSelector` to read data and `useDispatch` to update it.

## Build the Project


npm run build
npm run preview

The local demo API works with the Vite development and preview servers. A separate online API is needed if the built website is published to a static host.

The assignment asks for My JSON Server. This version uses the local demo API while that service is unavailable.

Sample product images are from [DummyJSON](https://dummyjson.com/docs/products).