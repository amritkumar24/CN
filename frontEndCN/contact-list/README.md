# Contact List

Contact List is a simple React app that shows a list of contacts. You can add, edit, and delete contacts.

Each contact shows a name, email, phone number, and company name.

<!-- Main features of the app -->
## Features

- View contacts from the API.
- Add a new contact.
- Edit a contact.
- Delete a contact.
- Use the app on desktop and mobile screens.

All form fields are required. The app also checks the email format.

## Technologies Used

- React
- JavaScript
- HTML through JSX
- CSS
- Fetch API
- Vite

## Folder Structure

```text
contact-list/
├── src/
│   ├── components/
│   │   ├── ContactCard.jsx
│   │   └── ContactForm.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

- `App.jsx` manages the contacts and API requests.
- `ContactCard.jsx` displays a contact.
- `ContactForm.jsx` contains the form for adding and editing.
- `App.css` and `index.css` contain the styles.
- `main.jsx` and `index.html` start the app.

<!-- Steps for running the project -->
## How to Run the Project

1. Install Node.js version 20.19 or later, or version 22.12 or later.
2. Open the `contact-list` folder in VS Code.
3. Open the terminal and install the dependencies.

   ```bash
   npm install
   ```

4. Start the app.

   ```bash
   npm run dev
   ```

5. Open the local address shown in the terminal. It is usually:

   ```text
   http://localhost:5173
   ```

Keep the terminal running while using the app.

## API Information

This project uses the JSONPlaceholder users API:

https://jsonplaceholder.typicode.com/users

The app makes these requests:

- **GET** to load contacts.
- **POST** to add a contact.
- **PUT** to edit a contact.
- **DELETE** to delete a contact.

JSONPlaceholder is a practice API, so changes are not saved permanently. The app keeps changes in React state while the page is open. After refreshing, the original contacts appear again.

New contacts get unique local IDs because the API may return the same ID for multiple new contacts. When editing or deleting a new contact, the app sends the request to `/users/1` and uses the local ID to update the selected contact.

## Conclusion

I built this project to practise React, forms, state, and API requests.