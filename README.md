# Deploy the App

## 1. Clone the Repo

Clone the repository into a local project folder on your device.

Open the project folder in VS Code and install the following 
extensions:

- Expo Tools
- React Native Tools

## 2. Install Node.js and Frontend Dependencies

Install Node.js for your operating system.

Download: [https://nodejs.org](https://nodejs.org)

You can verify your installation by running the following commands in your terminal:

```bash
node -v
npm -v
npx --version
```

### Install Frontend Dependencies

From the root folder of your local project repo, run:

```bash
npm ci
```

## 3. Set Up Expo Go

Download Expo Go to your phone.

You need to create an account to be able to use the front end.

Optionally, you can view the **Databases Project** organization on [expo.dev](expo.dev).
You should have recieved an invite to your uwm email. Register with expo, and
click [this link](expo.dev/accounts/databases-project) to see if you have access. 


If not, reach out to any member of the team to resolve the issue.

Once you're in, you can view a project called **Inventory & Waste Management**.

### Run the Frontend

1. Navigate to the root folder of your local project repository.
2. Run the following command in your terminal:

   ```bash
   npx expo start --go
   ```

3. Scan the QR code with your phone.
4. The application should launch in Expo Go.

### Troubleshooting

If the connection times out, you may need to create or sign in to
an Expo account and establish a tunnel for your connection.

Run the following command instead:

```bash
npx expo start --go --tunnel
```

## 4. Configure the Frontend Environment

Make sure you are working with Python version **3.12 or 3.13**
for backend development.

Create a `.env` file in the root folder of your project.

Add the following environment variable. The app reads this value for account
registration, sign-in, and all other API requests:

```dotenv
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
```

This is the local development URL for the FastAPI backend when the
frontend and backend are running on the same computer. On a physical phone,
use the computer's local network IP address instead of `127.0.0.1`, and make
sure the backend is reachable from the phone.

> **Note:** If you are running the frontend on a physical phone,
> replace `127.0.0.1` with the local IP address of the computer
> hosting the backend.

## 5. Set Up the Python Virtual Environment

Navigate to the backend folder

```bash
cd backend
```

### Initialize the Virtual Environment

**macOS / Linux:**

```bash
python3 -m venv .venv
```

**Windows:**

```powershell
python -m venv .venv
```

### Activate the Virtual Environment

**macOS / Linux:**

```bash
source .venv/bin/activate
```

**Windows (PowerShell):**

```powershell
.venv\Scripts\Activate.ps1
```

**Windows (Git Bash):**

```bash
source .venv/Scripts/activate
```

### Upgrade the Package Installer (if needed)

```bash
python -m pip install --upgrade pip
```

### Install Backend Dependencies

Install required dependencies using:

```bash
python -m pip install -r requirements.txt
```

## 6. Configure the Backend Environment

Create a separate `.env` file inside the `backend` folder.

### Secret Key
Generate a secret key:

**macOS / Linux:**

```bash
openssl rand -hex 32
```

**Windows:**

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Add the key to `backend/.env` in the format below:

```dotenv
JWT_SECRET_KEY=your_generated_secret_key
```

### Double Check File Locations

Your project should now contain two separate `.env` files:

```text
project-root/
├── .env
├── backend/
│   ├── .env
│   ├── .venv/
│   └── main.py
└── ...
```

## 7. Set Up the MySQL Database

The database for this project is hosted locally. It is assumed that you have MySQLServer and MySQL Workbench installed.

Do take note of your username, password, and port number, as you'll need them to connect to the database.

### Initialize the Database

Use the SQL schema file in the root folder to initialize
your local database.

1. Open MySQL Workbench and connect to your local server.
2. Select **File > Open SQL Script**.
3. Open the project's SQL schema file.
4. Execute the entire SQL script.
5. Refresh the **Schemas** panel in MySQL Workbench.
6. Verify that the `restaurant_inventory` database and its tables
   have been created.

### Configure the Database Connection

Open the `.env` file located inside your `backend` folder.

Add the following environment variable:

```dotenv
DATABASE_URL=mysql+pymysql://USERNAME:PASSWORD@localhost:3306/restaurant_inventory
```

Replace the placeholders with your local MySQL credentials.

If your username or password contain special URL characters,
such as `@`, `#`, `/`, or `%`, URL-encode those characters
before including them in `DATABASE_URL`.

Your `backend/.env` file should now contain the following:

```dotenv
JWT_SECRET_KEY=your_generated_secret_key
DATABASE_URL=mysql+pymysql://USERNAME:PASSWORD@localhost:3306/restaurant_inventory
```

## 8. Start the Backend

Make sure your terminal is in the `backend` folder and your
Python virtual environment is activated.

Run the following command:

```bash
uvicorn main:app --reload
```

Verify that the backend is running by visiting:

- API: http://127.0.0.1:8000
- Interactive API documentation: http://127.0.0.1:8000/docs

### Running the Backend for Physical Phone Testing

If you are accessing the backend from a physical phone using
Expo Go, start the backend with:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Make sure your phone and computer can communicate over the local
network and that `EXPO_PUBLIC_API_URL` contains your computer's
local IP address.

## 9. Testing/Using the App
### Mobile App
You can now use the app. Make sure to register an account. This
will show up in your local database, with default employee
permissions. To upgrade your permissions, you'll have to 
manually update them in your MySql Workbench app.

### API Endpoints
To test API endpoints on their own, visit the **interactive API
link** referenced in Step 8.
