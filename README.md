# CraveDash --- Multi-Restaurant Food Ordering & Delivery Orchestration Engine

CraveDash is an academic Spring Boot microservices project that
demonstrates restaurant and menu management, authenticated API access,
order placement, simulated payment processing, and order tracking.

## 1. Technology stack

-   Java 17
-   Spring Boot 3.3.5
-   Spring Cloud 2023.0.3
-   Spring Cloud Gateway
-   Netflix Eureka Service Discovery
-   OpenFeign for service-to-service HTTP calls
-   Spring Data JPA
-   H2 in-memory databases
-   Spring Security BCrypt password hashing
-   JSON Web Tokens (JWT)
-   Maven

## 2. Microservices and ports

  ------------------------------------------------------------------------
  Component                                     Port Responsibility
  --------------------- ---------------------------- ---------------------
  Eureka Server                                 8761 Service registry and
                                                     discovery

  API Gateway                                   8080 Single entry point,
                                                     routing, JWT
                                                     validation

  Restaurant Service                            8081 Restaurant CRUD and
                                                     menu management

  Order Service                                 8082 Order creation,
                                                     validation, tracking,
                                                     status

  Payment Service                               8083 Simulated payment
                                                     processing

  Auth Service                                  8084 Registration,
                                                     password hashing,
                                                     login, JWT issue
  ------------------------------------------------------------------------

Eureka dashboard: <http://localhost:8761>

All services use separate H2 in-memory databases. Data is intended for
local demonstration and is cleared when the corresponding service
process is restarted.

## 3. Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the component diagram and
request sequence.

High-level flow:

1.  A client sends requests through the API Gateway.
2.  The Gateway validates the bearer JWT for protected API routes.
3.  Eureka provides service discovery for Gateway routes and internal
    service calls.
4.  Order Service asks Restaurant Service to validate that each
    requested menu item exists, is available, and belongs to the
    selected restaurant.
5.  Order Service calculates the total and calls Payment Service.
6.  Payment Service records a simulated successful payment; Order
    Service marks the order `CONFIRMED`.
7.  The client can retrieve the order and update its status.

## 4. Prerequisites

-   JDK 17
-   Maven 3.8 or newer
-   Terminal
-   An IDE such as IntelliJ IDEA or Visual Studio Code (optional)

On macOS, select Java 17 in the current Terminal session:

``` bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
export PATH="$JAVA_HOME/bin:$PATH"
java -version
mvn -version
```

## 5. Build the project

Run these commands from the folder containing the root `pom.xml`:

``` bash
mvn clean package
```

The project is a Maven multi-module build. A successful build should
report `BUILD SUCCESS` and show success for the parent project and all
six modules.

## 6. Start the services

Start each service in a separate Terminal window. Keep all six processes
running during the demo.

From the project root:

**Terminal 1 --- Eureka Server**

``` bash
mvn -pl eureka-server spring-boot:run
```

**Terminal 2 --- Restaurant Service**

``` bash
mvn -pl restaurant-service spring-boot:run
```

**Terminal 3 --- Payment Service**

``` bash
mvn -pl payment-service spring-boot:run
```

**Terminal 4 --- Auth Service**

``` bash
mvn -pl auth-service spring-boot:run
```

**Terminal 5 --- Order Service**

``` bash
mvn -pl order-service spring-boot:run
```

**Terminal 6 --- API Gateway**

``` bash
mvn -pl api-gateway spring-boot:run
```

Wait for each service to finish starting. Open <http://localhost:8761>
and confirm that the services register with Eureka.

## 7. Authentication

Auth endpoints are public and are called directly on Auth Service in
this demo.

### Register a user

``` bash
curl -i -X POST http://localhost:8084/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"demo_user","password":"cravedash123"}'
```

Use a new username if it already exists. The password must contain at
least six characters.

### Log in and store the JWT

``` bash
TOKEN=$(curl -s -X POST http://localhost:8084/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo_user","password":"cravedash123"}' \
  | python3 -c 'import sys,json; print(json.load(sys.stdin)["token"])')
```

The token expires after 24 hours. Use it in protected Gateway requests:

``` bash
-H "Authorization: Bearer $TOKEN"
```

The `TOKEN` shell variable is local to the Terminal window where it was
created. Generate it again in a different Terminal window.

## 8. API reference

Protected endpoints below are accessed through `http://localhost:8080`
and require a valid bearer token.

### Auth Service --- direct port 8084

  Method   Endpoint               Purpose
  -------- ---------------------- ------------------------------
  POST     `/api/auth/register`   Register a user
  POST     `/api/auth/login`      Authenticate and receive JWT

### Restaurant Service --- Gateway port 8080

  --------------------------------------------------------------------------------------------------------------
  Method                  Endpoint                                                       Purpose
  ----------------------- -------------------------------------------------------------- -----------------------
  GET                     `/api/restaurants`                                             List restaurants

  POST                    `/api/restaurants`                                             Create a restaurant

  GET                     `/api/restaurants/{id}`                                        Get one restaurant

  PUT                     `/api/restaurants/{id}`                                        Update a restaurant

  DELETE                  `/api/restaurants/{id}`                                        Delete a restaurant

  GET                     `/api/restaurants/{id}/menu`                                   List a restaurant's
                                                                                         menu

  POST                    `/api/restaurants/{id}/menu`                                   Add a menu item

  GET                     `/api/restaurants/menu/item/{itemId}`                          Get a menu item

  PUT                     `/api/restaurants/menu/{itemId}/availability?available=true`   Change item
                                                                                         availability
  --------------------------------------------------------------------------------------------------------------

Example restaurant:

``` bash
curl -i -X POST http://localhost:8080/api/restaurants \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Pizza Palace","address":"Hyderabad, Telangana"}'
```

Example menu item (replace the restaurant ID if needed):

``` bash
curl -i -X POST http://localhost:8080/api/restaurants/1/menu \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Margherita Pizza","description":"Classic cheese pizza","price":249,"category":"Pizza","available":true}'
```

### Order Service --- Gateway port 8080

  --------------------------------------------------------------------------------------------
  Method                  Endpoint                                     Purpose
  ----------------------- -------------------------------------------- -----------------------
  POST                    `/api/orders`                                Place an order

  GET                     `/api/orders`                                List all orders

  GET                     `/api/orders/{id}`                           Track one order

  PUT                     `/api/orders/{id}/status?status=DELIVERED`   Update order status
  --------------------------------------------------------------------------------------------

Example order:

``` bash
curl -i -X POST http://localhost:8080/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"restaurantId":1,"items":[{"itemId":1,"quantity":2}]}'
```

The response contains the generated order ID, status, total amount, and
payment ID. Use the returned order ID in the next requests.

Track an order:

``` bash
curl -i http://localhost:8080/api/orders/1 \
  -H "Authorization: Bearer $TOKEN"
```

Update its status:

``` bash
curl -i -X PUT "http://localhost:8080/api/orders/1/status?status=DELIVERED" \
  -H "Authorization: Bearer $TOKEN"
```

### Payment Service --- Gateway port 8080

  Method   Endpoint               Purpose
  -------- ---------------------- ----------------------------
  POST     `/api/payments`        Create a simulated payment
  GET      `/api/payments`        List payments
  GET      `/api/payments/{id}`   Get one payment

Payment is normally initiated internally by Order Service. Direct
payment requests are also protected by the Gateway.

## 9. Order workflow and statuses

The order workflow is:

`Request received → Menu item validation → Total calculated → PAYMENT_PENDING → Payment processed → CONFIRMED`

If payment processing fails, the order is marked `PAYMENT_FAILED`. The
status endpoint can subsequently update an existing order (for example,
to `PREPARING`, `OUT_FOR_DELIVERY`, or `DELIVERED`).

The payment integration in this academic project is simulated. It does
not connect to a bank, payment gateway, or real payment method.

## 10. Project structure

``` text
CraveDash/
├── pom.xml
├── README.md
├── ARCHITECTURE.md
├── eureka-server/
├── api-gateway/
├── auth-service/
├── restaurant-service/
├── order-service/
└── payment-service/
```

Each service contains its own Maven `pom.xml`, application entry point,
configuration, and Java source. The domain services use separate H2
databases.

## 11. Security and limitations

-   Passwords are stored using BCrypt hashing.
-   JWT bearer tokens are validated at the API Gateway for protected
    routes.
-   The JWT signing secret in this academic codebase is a development
    placeholder. Do not use it in production; load a strong secret from
    a secure environment variable or secret manager.
-   H2 databases are in-memory and are not intended for durable storage.
-   Payment processing is simulated.
-   The project demonstrates basic service discovery and synchronous
    service communication. Production systems would also need stronger
    validation, centralized configuration, observability,
    retries/timeouts, circuit breakers, idempotency, durable databases,
    and a robust distributed transaction strategy.

## 12. Verification record

The developer's local run reported `BUILD SUCCESS` for the parent Maven
project and all six modules. The demonstrated runtime flow also
succeeded for registration/login, JWT-protected Gateway requests,
restaurant/menu operations, order placement, simulated payment, order
tracking, order status update, and listing orders.

------------------------------------------------------------------------

**Project:** CraveDash --- Multi-Restaurant Food Ordering & Delivery
Orchestration Engine\
**Java:** 17\
**Build:** Maven multi-module
