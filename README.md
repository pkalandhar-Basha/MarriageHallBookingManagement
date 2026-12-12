<img width="1903" height="879" alt="Screenshot 2026-12-12 092255" src="https://github.com/user-attachments/assets/e9b56354-f524-4f39-bf93-0cd35d4c4435" /># VIVAHA — Marriage Hall Booking Management System

The frontend is styled to match the supplied VIVAHA landing page and reservation dashboard reference screenshots.

Spring Boot 3 + Java 17 + H2 file database REST API with a Bootstrap 5 / Vanilla JavaScript frontend.

## Requirements
- JDK 17 or newer
- Maven 3.8+
- Spring Tool Suite (STS) or Eclipse with Spring Tools

## 1. Import into STS / Eclipse
1. Extract this ZIP archive to a normal folder.
2. Open Spring Tool Suite.
3. Select **File → Import → Maven → Existing Maven Projects**.
4. Browse to the extracted `MarriageHallBookingManagement` folder.
5. Select the project `pom.xml`, then click **Finish**.
6. Wait for Maven dependencies to download.
7. Right-click the project and choose **Maven → Update Project**, then click **OK**.
8. Open `MarriageHallBookingApplication.java`, right-click → **Run As → Spring Boot App**.

## 2. Open the application
Visit http://localhost:8080/

## 3. Open the H2 database console
Visit http://localhost:8080/h2-console and use:
- Driver Class: `org.h2.Driver`
- JDBC URL: `jdbc:h2:file:./data/marriage_hall_db;DB_CLOSE_ON_EXIT=FALSE`
- User Name: `sa`
- Password: leave empty

The H2 database is stored in the project's `data` folder and persists after restarting the application. Hibernate creates/updates tables from the JPA entities at startup.

## REST API
Base URL: `/api/v1/hall-bookings`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/hall-bookings` | List all |
| GET | `/api/v1/hall-bookings/{id}` | Get one |
| POST | `/api/v1/hall-bookings` | Create |
| PUT | `/api/v1/hall-bookings/{id}` | Update |
| DELETE | `/api/v1/hall-bookings/{id}` | Delete |
| GET | `/api/v1/hall-bookings/reports/dates?start=2027-01-01&end=2027-01-31` | Event date range |
| GET | `/api/v1/hall-bookings/reports/capacity?minCapacity=100` | Minimum capacity |
| GET | `/api/v1/hall-bookings/reports/status?status=CONFIRMED` | Status filter |

### Example POST JSON
```json
{
  "customerName": "Aarav Sharma",
  "hallName": "Grand Palace Hall",
  "eventDate": "2027-01-15",
  "hallCapacity": 250,
  "rentAmount": 75000.00,
  "bookingStatus": "CONFIRMED"
}
```

## Validation and business rules
- Customer and hall names are required (maximum 100 characters).
- Event date must be today or a future date.
- Hall capacity must be greater than 50.
- Rent must be greater than zero.
- Status must be `CONFIRMED`, `PENDING`, or `CANCELLED`.
- A hall cannot have more than one non-cancelled booking on the same date. Cancelled bookings do not block the date.
- Validation failures return HTTP 400; missing IDs return 404; duplicate hall/date bookings return 409; successful creation returns 201.

## Project structure
- `controller`: REST endpoints and centralized error responses
- `service`: validation/business rules and report operations
- `repository`: Spring Data JPA database access
- `entity`: JPA entity and booking status
- `dto`: validated request payload
- `src/main/resources/static`: HTML, CSS and JavaScript frontend
- `database`: SQL database/table creation script

Hibernate `ddl-auto=update` keeps the entity schema synchronized at startup. The supplied SQL script is also provided for database setup and inspection.

<img width="1214" height="509" alt="Screenshot 2026-12-12 092350" src="https://github.com/user-attachments/assets/6931f33e-8cb2-4b83-b74c-c559fbb14e4e" />
<img width="1902" height="730" alt="Screenshot 2026-12-12 092320" src="https://github.com/user-attachments/assets/5c908479-b0a1-4fd1-b73e-2075db434c73" />
<img width="1903" height="879" alt="Screenshot 2026-12-12 092255" src="https://github.com/user-attachments/assets/fef24691-b941-489d-ad3d-35a03d7ca5b4" />

