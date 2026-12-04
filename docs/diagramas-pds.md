# Diagramas de Classes e Arquitetura (Locus)

Documentação dos diagramas de classes e da arquitetura em camadas do projeto Locus para a disciplina de Projeto Detalhado de Software.

Os diagramas abaixo podem ser visualizados diretamente pelo Mermaid no GitHub ou em formato vetorial (SVG) na pasta [docs/diagramas/](./diagramas/).

## 1. Diagrama Geral

Visão consolidada dos controladores e dos cinco padrões GoF aplicados no backend (Singleton, Factory, Strategy, Facade e Adapter).

- SVG: [diagrama_geral.svg](./diagramas/diagrama_geral.svg)

```mermaid
classDiagram
  direction TB

  class PropertyController {
    <<Controller>>
    +create(data: CreatePropertyDTO) Promise~Property~
    +get(id: string) Promise~Property~
    +list() Promise~Property[]~
    +search(data: SearchPropertiesDTO) Promise
    +update(data: UpdatePropertyDTO) Promise~Property~
    +delete(id: string) Promise
  }
  class RentalController {
    <<Controller>>
    -facade: ImobiliariaFacade
    +create(data: CreateRentalDTO) Promise~Rental~
    +get(id: string) Promise~Rental~
    +list() Promise~Rental[]~
    +releaseRentalKeys(id: string) Promise~Rental~
    +getOverview(id: string) Promise
    +terminate(data: TerminateRentalDTO) Promise
    +cancel(id: string, options?) Promise
  }
  class InspectionController {
    <<Controller>>
    +get(id: string) Promise~InspectionDetails~
    +list(data: ListInspectionsDTO) Promise
    +recordEntry(data: RecordEntryInspectionDTO) Promise~InspectionDetails~
    +recordExit(data: RecordExitInspectionDTO) Promise~InspectionDetails~
  }
  class LateFeeController {
    <<Controller>>
    -calculateDailyLateFee: CalculateDailyLateFee
    -financialRepository: IFinancialRepository
    +calculate(data: CalculateDailyLateFeeDTO) Promise~DailyLateFeeCalculation~
  }

  class ImobiliariaFacade {
    <<Facade>>
    -getRental: GetRental
    -getTerminationSummary: GetRentalTerminationSummary
    +getRentalOverview(rentalId: string) Promise
  }
  class GetRental {
    +execute(id: string) Promise~Rental~
  }
  class GetRentalTerminationSummary {
    +execute(id: string) Promise
  }

  RentalController *-- ImobiliariaFacade
  ImobiliariaFacade --> GetRental
  ImobiliariaFacade --> GetRentalTerminationSummary

  class IFinancialRepository {
    <<interface>>
    +getGlobalSettings() Promise~GlobalFinancialSettings~
  }
  class CalculateDailyLateFee {
    <<Context>>
    -defaultStrategy: LateFeeStrategy
    -noInterestStrategy: LateFeeStrategy
    +CalculateDailyLateFee(defaultStrategy?, noInterestStrategy?)
    +execute(dto, rules?, strategy?: LateFeeStrategy) DailyLateFeeCalculation
  }
  class LateFeeStrategy {
    <<interface>>
    +calculate(installment, rules, calculationDate)
  }
  class ConfiguredLateFeeStrategy {
    +calculate(installment, rules, calculationDate)
  }
  class NoInterestLateFeeStrategy {
    +calculate(installment, rules, calculationDate)
  }

  LateFeeController --> IFinancialRepository
  LateFeeController --> CalculateDailyLateFee
  CalculateDailyLateFee o--> LateFeeStrategy : delega
  ConfiguredLateFeeStrategy ..|> LateFeeStrategy
  NoInterestLateFeeStrategy ..|> LateFeeStrategy

  class RecordEntryInspection {
    +execute(input: RecordEntryInspectionDTO) Promise~InspectionDetails~
  }
  class RecordExitInspection {
    +execute(input: RecordExitInspectionDTO) Promise~InspectionDetails~
  }
  class InspectionFactory {
    <<Factory>>
    +create(type: "ENTRY" | "EXIT", data: InspectionData)$ Inspection
  }
  class Inspection {
    <<interface>>
    +id: string
    +propertyId: string
    +contractId: string
    +type: "ENTRY" | "EXIT"
  }
  class BaseInspection {
    <<abstract>>
    +type: "ENTRY" | "EXIT"*
  }
  class EntryInspection {
    +type = "ENTRY"
  }
  class ExitInspection {
    +type = "EXIT"
  }

  InspectionController --> RecordEntryInspection
  InspectionController --> RecordExitInspection
  RecordEntryInspection ..> InspectionFactory
  RecordExitInspection ..> InspectionFactory
  InspectionFactory ..> EntryInspection : cria
  InspectionFactory ..> ExitInspection : cria
  BaseInspection ..|> Inspection
  EntryInspection --|> BaseInspection
  ExitInspection --|> BaseInspection

  class DatabaseConnection {
    <<Singleton>>
    -instance: DatabaseConnection$
    +readonly databasePath: string
    +readonly client: Client
    +readonly db: DrizzleDB
    -DatabaseConnection()
    +getInstance()$ DatabaseConnection
  }

  class IPasswordHasher {
    <<interface>>
    +hash(password: string) Promise~string~
    +compare(password: string, passwordHash: string) Promise~boolean~
  }
  class BcryptPasswordHasher {
    <<Adapter>>
    +hash(plainText: string) Promise~string~
    +compare(plainText: string, hash: string) Promise~boolean~
  }
  class INativeNotificationPublisher {
    <<interface>>
    +show(notification, onClick, onFailure) boolean
  }
  class ElectronNativeNotificationPublisher {
    <<Adapter>>
    +show(notification, onClick, onFailure) boolean
  }

  BcryptPasswordHasher ..|> IPasswordHasher
  ElectronNativeNotificationPublisher ..|> INativeNotificationPublisher
```

## 2. Singleton (DatabaseConnection)

Mantém uma instância única da conexão SQLite/Drizzle compartilhada pelos repositórios.

- Código: `locus-pi1/src/main/infrastructure/database/db.ts`
- SVG: [singleton-conexao-db.svg](./diagramas/singleton-conexao-db.svg)

```mermaid
classDiagram
  class DatabaseConnection {
    <<Singleton>>
    -instance: DatabaseConnection$
    +readonly databasePath: string
    +readonly client: Client
    +readonly db: DrizzleDB
    -DatabaseConnection()
    +getInstance()$ DatabaseConnection
  }

  class DrizzlePropertyRepository {
    +create(property) Promise~Property~
    +findById(id) Promise~Property~
    +findAll() Promise~Property[]~
  }

  class DrizzleRentalRepository {
    +create(rental) Promise~Rental~
    +findById(id) Promise~Rental~
  }

  DatabaseConnection --> DatabaseConnection : instância única
  DrizzlePropertyRepository ..> DatabaseConnection : usa db compartilhado
  DrizzleRentalRepository ..> DatabaseConnection : usa db compartilhado
```

## 3. Factory e Polimorfismo (InspectionFactory)

Centraliza a criação de `EntryInspection` e `ExitInspection` a partir de `BaseInspection`, mantendo os casos de uso acoplados apenas à interface `Inspection`.

- Código:
  - `locus-pi1/src/main/domain/entities/Inspection.ts`
  - `locus-pi1/src/main/domain/factories/InspectionFactory.ts`
  - `locus-pi1/src/main/application/use-cases/RecordEntryInspection.ts`
  - `locus-pi1/src/main/application/use-cases/RecordExitInspection.ts`
  - `locus-pi1/src/main/domain/factories/__tests__/InspectionFactory.test.ts`
- SVG: [fabrica_vistoria.svg](./diagramas/fabrica_vistoria.svg)

```mermaid
classDiagram
  class InspectionController {
    <<Controller>>
    +recordEntry(data: RecordEntryInspectionDTO) Promise~InspectionDetails~
    +recordExit(data: RecordExitInspectionDTO) Promise~InspectionDetails~
  }

  class RecordEntryInspection {
    +execute(input: RecordEntryInspectionDTO) Promise~InspectionDetails~
  }

  class RecordExitInspection {
    +execute(input: RecordExitInspectionDTO) Promise~InspectionDetails~
  }

  class InspectionFactory {
    <<Factory>>
    +create(type: "ENTRY" | "EXIT", data: InspectionData)$ Inspection
  }

  class Inspection {
    <<interface>>
    +id: string
    +propertyId: string
    +contractId: string
    +type: "ENTRY" | "EXIT"
    +inspectedAt: number
    +description: string
    +reportReference: string | null
    +createdAt: number
  }

  class BaseInspection {
    <<abstract>>
    +id: string
    +propertyId: string
    +contractId: string
    +inspectedAt: number
    +description: string
    +reportReference: string | null
    +createdAt: number
    +abstract readonly type: "ENTRY" | "EXIT"
    #BaseInspection(data: InspectionData)
  }

  class EntryInspection {
    +readonly type = "ENTRY"
    +EntryInspection(data: InspectionData)
  }

  class ExitInspection {
    +readonly type = "EXIT"
    +ExitInspection(data: InspectionData)
  }

  InspectionController --> RecordEntryInspection
  InspectionController --> RecordExitInspection
  RecordEntryInspection ..> InspectionFactory : solicita criação
  RecordExitInspection ..> InspectionFactory : solicita criação
  InspectionFactory ..> Inspection : retorna abstração
  InspectionFactory ..> EntryInspection : instancia
  InspectionFactory ..> ExitInspection : instancia
  BaseInspection ..|> Inspection
  EntryInspection --|> BaseInspection
  ExitInspection --|> BaseInspection
```

## 4. Strategy e DIP (LateFeeStrategy)

Separa as regras de cálculo de multa e juros em estratégias intercambiáveis (`ConfiguredLateFeeStrategy` e `NoInterestLateFeeStrategy`) injetáveis em `CalculateDailyLateFee`. O `LateFeeController` depende da interface `IFinancialRepository`.

- Código:
  - `locus-pi1/src/main/application/strategies/LateFeeStrategy.ts`
  - `locus-pi1/src/main/application/use-cases/CalculateDailyLateFee.ts`
  - `locus-pi1/src/main/application/controllers/LateFeeController.ts`
  - `locus-pi1/src/main/domain/repositories/IFinancialRepository.ts`
  - `locus-pi1/src/main/application/use-cases/__tests__/CalculateDailyLateFee.test.ts`
- SVG: [strategy_multa_atraso.svg](./diagramas/strategy_multa_atraso.svg)

```mermaid
classDiagram
  class LateFeeController {
    <<Controller>>
    -calculateDailyLateFee: CalculateDailyLateFee
    -financialRepository: IFinancialRepository
    +calculate(data: CalculateDailyLateFeeDTO) Promise~DailyLateFeeCalculation~
  }

  class IFinancialRepository {
    <<interface>>
    +getGlobalSettings() Promise~GlobalFinancialSettings~
  }

  class DrizzleFinancialRepository {
    +getGlobalSettings() Promise~GlobalFinancialSettings~
  }

  class CalculateDailyLateFee {
    <<Context>>
    -defaultStrategy: LateFeeStrategy
    -noInterestStrategy: LateFeeStrategy
    +CalculateDailyLateFee(defaultStrategy?: LateFeeStrategy, noInterestStrategy?: LateFeeStrategy)
    +execute(dto: CalculateDailyLateFeeDTO, rules?: FinancialLateRules, strategy?: LateFeeStrategy) DailyLateFeeCalculation
  }

  class LateFeeStrategy {
    <<interface>>
    +calculate(installment: FinancialInstallment, rules: FinancialLateRules, calculationDate: string)
  }

  class ConfiguredLateFeeStrategy {
    +calculate(installment: FinancialInstallment, rules: FinancialLateRules, calculationDate: string)
  }

  class NoInterestLateFeeStrategy {
    +calculate(installment: FinancialInstallment, rules: FinancialLateRules, calculationDate: string)
  }

  DrizzleFinancialRepository ..|> IFinancialRepository
  LateFeeController --> IFinancialRepository : DIP
  LateFeeController --> CalculateDailyLateFee
  CalculateDailyLateFee o--> LateFeeStrategy : delega cálculo
  ConfiguredLateFeeStrategy ..|> LateFeeStrategy
  NoInterestLateFeeStrategy ..|> LateFeeStrategy
```

## 5. Facade (ImobiliariaFacade e VisitReminderService)

Expõe operações simplificadas sobre conjuntos de casos de uso e repositórios: `ImobiliariaFacade` agrega os dados da visão geral da locação e `VisitReminderService` concentra consulta, disparo, descarte e agendamento de lembretes de visitas. Na fronteira do Electron, `preload.ts` também atua como fachada via `window.api`.

- Código:
  - `locus-pi1/src/main/application/facades/ImobiliariaFacade.ts`
  - `locus-pi1/src/main/application/controllers/RentalController.ts`
  - `locus-pi1/src/main/application/services/VisitReminderService.ts`
  - `locus-pi1/src/preload/preload.ts`
- SVG: [facade_imobiliaria_lembretes.svg](./diagramas/facade_imobiliaria_lembretes.svg)

```mermaid
classDiagram
  class RentalController {
    <<Controller>>
    -facade: ImobiliariaFacade
    +getOverview(id: string) Promise
  }

  class ImobiliariaFacade {
    <<Facade>>
    -getRental: GetRental
    -getTerminationSummary: GetRentalTerminationSummary
    +getRentalOverview(rentalId: string) Promise
  }

  class GetRental {
    +execute(id: string) Promise~Rental~
  }

  class GetRentalTerminationSummary {
    +execute(id: string) Promise
  }

  RentalController *-- ImobiliariaFacade
  ImobiliariaFacade --> GetRental
  ImobiliariaFacade --> GetRentalTerminationSummary

  class VisitsIpc {
    <<IPC Handler>>
    +registerVisitsIpc(notificationService) VisitReminderService
  }

  class VisitReminderService {
    <<Facade>>
    -getAlertsUseCase: GetVisitAlerts
    -dismissUseCase: DismissVisitReminder
    -visitRepository: IVisitRepository
    -reminderRepository: IVisitReminderRepository
    -notifier: IVisitNotifier
    +getAlerts(options) Promise~VisitAlert[]~
    +checkAndDispatch(now) Promise~VisitAlert[]~
    +dismissReminder(visitId, stage, dismissedAt) Promise
    +start(intervalMs) void
    +stop() void
  }

  class GetVisitAlerts {
    +execute(options) Promise~VisitAlert[]~
  }

  class DismissVisitReminder {
    +execute(dto) Promise
  }

  class IVisitRepository {
    <<interface>>
  }

  class IVisitReminderRepository {
    <<interface>>
  }

  class IVisitNotifier {
    <<interface>>
    +notify(alert: VisitAlert) Promise~void~
  }

  VisitsIpc --> VisitReminderService : usa fachada
  VisitReminderService --> GetVisitAlerts
  VisitReminderService --> DismissVisitReminder
  VisitReminderService o--> IVisitRepository
  VisitReminderService o--> IVisitReminderRepository
  VisitReminderService o--> IVisitNotifier
```

## 6. Adapter (Serviços Externos e Infraestrutura)

Adapta bibliotecas externas e APIs de ambiente (`bcryptjs`, `Electron.Notification`, `NotificationService` e `fs/promises`) às interfaces definidas no domínio e na aplicação.

- Código:
  - `locus-pi1/src/main/infrastructure/security/bcrypt-password-hasher.ts`
  - `locus-pi1/src/main/application/services/ElectronNativeNotificationPublisher.ts`
  - `locus-pi1/src/main/application/services/VisitReminderService.ts`
  - `locus-pi1/src/main/infrastructure/filesystem/LocalFileStorage.ts`
- SVG: [adapter_servicos_externos.svg](./diagramas/adapter_servicos_externos.svg)

```mermaid
classDiagram
  class LoginUser {
    <<Client>>
    -passwordHasher: IPasswordHasher
    +execute(dto: LoginUserDTO) Promise~Session~
  }

  class IPasswordHasher {
    <<Target / interface>>
    +hash(password: string) Promise~string~
    +compare(password: string, passwordHash: string) Promise~boolean~
  }

  class BcryptPasswordHasher {
    <<Adapter>>
    +hash(plainText: string) Promise~string~
    +compare(plainText: string, hash: string) Promise~boolean~
  }

  class bcryptjs {
    <<Adaptee / external>>
    +hash(s, salt) Promise~string~
    +compare(s, hash) Promise~boolean~
  }

  LoginUser --> IPasswordHasher
  BcryptPasswordHasher ..|> IPasswordHasher
  BcryptPasswordHasher --> bcryptjs

  class NotificationService {
    <<Client>>
    -nativePublisher: INativeNotificationPublisher
    +publish(input: NewAppNotification) Promise
  }

  class INativeNotificationPublisher {
    <<Target / interface>>
    +show(notification, onClick, onFailure) boolean
  }

  class ElectronNativeNotificationPublisher {
    <<Adapter>>
    +show(notification, onClick, onFailure) boolean
  }

  class ElectronNotification {
    <<Adaptee / Electron API>>
    +isSupported() boolean
    +show() void
  }

  NotificationService --> INativeNotificationPublisher
  ElectronNativeNotificationPublisher ..|> INativeNotificationPublisher
  ElectronNativeNotificationPublisher --> ElectronNotification

  class IVisitNotifier {
    <<Target / interface>>
    +notify(alert: VisitAlert) Promise~void~
  }

  class NotificationServiceVisitNotifier {
    <<Adapter>>
    -notificationService: NotificationService
    +notify(alert: VisitAlert) Promise~void~
  }

  NotificationServiceVisitNotifier ..|> IVisitNotifier
  NotificationServiceVisitNotifier --> NotificationService

  class IFileStorage {
    <<Target / interface>>
    +save(sourcePath, destinationDir, fileName) Promise~string~
    +delete(filePath) Promise~void~
    +exists(filePath) Promise~boolean~
    +getPath(destinationDir, fileName) string
  }

  class LocalFileStorage {
    <<Adapter>>
    +save(sourcePath, destinationDir, fileName) Promise~string~
    +delete(filePath) Promise~void~
    +exists(filePath) Promise~boolean~
    +getPath(destinationDir, fileName) string
  }

  class NodeFsPromises {
    <<Adaptee / Node.js>>
    +mkdir(path, options)
    +copyFile(src, dest)
    +unlink(path)
    +access(path)
  }

  LocalFileStorage ..|> IFileStorage
  LocalFileStorage --> NodeFsPromises
```

## 7. Separação Interface / Lógica e Controladores

Fluxo entre interface React (`renderer`), ponte `preload.ts`, handlers IPC, controladores, camada de aplicação, domínio e infraestrutura.

- Controladores:
  - `locus-pi1/src/main/application/controllers/PropertyController.ts`
  - `locus-pi1/src/main/application/controllers/RentalController.ts`
  - `locus-pi1/src/main/application/controllers/InspectionController.ts`
  - `locus-pi1/src/main/application/controllers/LateFeeController.ts`
- SVG: [arquitetura_camadas_controladores.svg](./diagramas/arquitetura_camadas_controladores.svg)

```mermaid
flowchart TB
  subgraph UI["Camada de Interface (Renderer - React)"]
    R1["Imoveis.jsx / VisaoGeralImovel.jsx"]
    R2["Vistorias.jsx"]
    R3["Pagamentos.jsx"]
    R4["Contratos.jsx"]
  end

  subgraph Preload["Fronteira / Facade de Comunicação (Preload)"]
    P["preload.ts (window.api)"]
  end

  subgraph IPC["Adaptadores de Entrada (Electron IPC)"]
    I1["properties.ipc.ts"]
    I2["rentals.ipc.ts"]
    I3["inspections.ipc.ts"]
    I4["late-fee.ipc.ts"]
  end

  subgraph Controllers["Controladores (GRASP Controller)"]
    C1["PropertyController"]
    C2["RentalController"]
    C3["InspectionController"]
    C4["LateFeeController"]
  end

  subgraph App["Camada de Aplicação (Use Cases, Facades & Strategies)"]
    F1["ImobiliariaFacade"]
    UC["Use Cases (Create*, Get*, Record*, CalculateDailyLateFee)"]
    ST["LateFeeStrategy (Configured / NoInterest)"]
  end

  subgraph Domain["Camada de Domínio (Entidades, Factories & Interfaces)"]
    FAC["InspectionFactory + BaseInspection (Entry / Exit)"]
    REPO_IF["Interfaces de Repositório (IPropertyRepository, IFinancialRepository, ...)"]
  end

  subgraph Infra["Camada de Infraestrutura (Persistência & Adapters)"]
    DB["DatabaseConnection (Singleton)"]
    DRIZZLE["Repositórios Drizzle (Drizzle*Repository)"]
    ADAPT["Adapters (BcryptPasswordHasher, LocalFileStorage, ElectronNativeNotificationPublisher)"]
  end

  R1 --> P
  R2 --> P
  R3 --> P
  R4 --> P

  P --> I1
  P --> I2
  P --> I3
  P --> I4

  I1 --> C1
  I2 --> C2
  I3 --> C3
  I4 --> C4

  C1 --> UC
  C2 --> UC
  C2 --> F1
  F1 --> UC
  C3 --> UC
  C4 --> UC
  C4 --> REPO_IF

  UC --> ST
  UC --> FAC
  UC --> REPO_IF

  DRIZZLE -. implements .-> REPO_IF
  DRIZZLE --> DB
  ADAPT -. implements .-> REPO_IF
```
