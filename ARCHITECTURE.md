# CraveDash Architecture

## 1. Component architecture

``` mermaid
flowchart TB
    Client["Client / curl / frontend"]
    Gateway["API Gateway<br/>:8080<br/>JWT validation + routing"]
    Eureka["Eureka Discovery Server<br/>:8761"]

    Auth["Auth Service<br/>:8084<br/>Register / Login / JWT"]
    Restaurant["Restaurant Service<br/>:8081<br/>Restaurant + Menu APIs"]
    Order["Order Service<br/>:8082<br/>Order + Tracking APIs"]
    Payment["Payment Service<br/>:8083<br/>Simulated Payments"]

    AuthDB[("Auth H2 DB")]
    RestaurantDB[("Restaurant H2 DB")]
    OrderDB[("Order H2 DB")]
    PaymentDB[("Payment H2 DB")]

    Client -->|"Auth requests"| Auth
    Client -->|"Protected API requests + Bearer JWT"| Gateway

    Gateway -->|"lb://AUTH-SERVICE"| Auth
    Gateway -->|"lb://RESTAURANT-SERVICE"| Restaurant
    Gateway -->|"lb://ORDER-SERVICE"| Order
    Gateway -->|"lb://PAYMENT-SERVICE"| Payment

    Auth --> AuthDB
    Restaurant --> RestaurantDB
    Order --> OrderDB
    Payment --> PaymentDB

    Order -->|"OpenFeign: fetch item and validate availability"| Restaurant
    Order -->|"OpenFeign: create simulated payment"| Payment

    Auth -.->|"registers"| Eureka
    Restaurant -.->|"registers"| Eureka
    Order -.->|"registers"| Eureka
    Payment -.->|"registers"| Eureka
    Gateway -.->|"discovers service instances"| Eureka
```

## 2. Component responsibilities

  -----------------------------------------------------------------------
  Component                           Responsibility
  ----------------------------------- -----------------------------------
  Client                              Sends registration, login,
                                      restaurant, menu, order, and
                                      tracking requests

  API Gateway                         Provides a single API entry point,
                                      validates JWT bearer tokens, and
                                      routes requests

  Eureka Server                       Maintains the registry of service
                                      instances

  Auth Service                        Registers users, hashes passwords
                                      with BCrypt, validates credentials,
                                      and issues JWTs

  Restaurant Service                  Creates, reads, updates, and
                                      deletes restaurants; manages menu
                                      items and availability

  Order Service                       Validates requested items,
                                      calculates totals, persists orders,
                                      calls payment, and manages order
                                      status

  Payment Service                     Records a simulated payment and
                                      returns a payment result

  H2 databases                        Provide separate in-memory
                                      persistence for each service
  -----------------------------------------------------------------------

## 3. Request sequence: successful order

``` mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant G as API Gateway
    participant O as Order Service
    participant R as Restaurant Service
    participant P as Payment Service
    participant E as Eureka

    C->>G: POST /api/orders + Bearer JWT
    G->>G: Validate JWT
    G->>E: Resolve ORDER-SERVICE
    E-->>G: Order Service instance
    G->>O: Forward order request
    O->>E: Resolve RESTAURANT-SERVICE
    E-->>O: Restaurant Service instance
    O->>R: GET menu item by itemId
    R-->>O: Item, restaurantId, price, availability
    O->>O: Validate item and calculate total
    O->>O: Save order as PAYMENT_PENDING
    O->>E: Resolve PAYMENT-SERVICE
    E-->>O: Payment Service instance
    O->>P: POST /api/payments
    P->>P: Save simulated payment as SUCCESS
    P-->>O: Payment response
    O->>O: Save order as CONFIRMED
    O-->>G: 201 Created + order details
    G-->>C: 201 Created + order details
```

## 4. Authentication sequence

1.  The client sends credentials to `POST /api/auth/register`.
2.  Auth Service hashes the password using BCrypt and stores the user
    record.
3.  The client sends credentials to `POST /api/auth/login`.
4.  Auth Service verifies the password and issues a signed JWT.
5.  The client sends the JWT in the `Authorization: Bearer <token>`
    header to protected Gateway routes.
6.  API Gateway validates the token before forwarding the request.

Auth endpoints are public so that a user can register and log in. The
business APIs are protected by the Gateway JWT filter.

## 5. Service registry and communication

-   Every Spring Boot service registers with Eureka using its
    application/service name.
-   API Gateway uses service IDs such as `lb://ORDER-SERVICE` rather
    than hard-coded service URLs.
-   Order Service uses Spring Cloud OpenFeign clients to call
    `RESTAURANT-SERVICE` and `PAYMENT-SERVICE`.
-   Spring Cloud LoadBalancer resolves the service instance through
    discovery.

## 6. Data ownership

Each service owns its own H2 database. One service does not directly
read or write another service's database.

  Database        Owned by             Example records
  --------------- -------------------- --------------------------------------
  Auth H2         Auth Service         Usernames and BCrypt password hashes
  Restaurant H2   Restaurant Service   Restaurants and menu items
  Order H2        Order Service        Customer orders and status
  Payment H2      Payment Service      Simulated payment records

These databases are in-memory for the academic demonstration. Restarting
a service clears that service's data.
