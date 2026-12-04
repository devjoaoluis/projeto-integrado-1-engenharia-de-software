import { ipcMain } from "electron";
import { GetInspection } from "../../application/use-cases/GetInspection";
import { ListInspections, ListInspectionsDTO } from "../../application/use-cases/ListInspections";
import { DrizzleInspectionRepository } from "../../infrastructure/repositories/DrizzleInspectionRepository";
import { DrizzlePropertyRepository } from "../../infrastructure/repositories/DrizzlePropertyRepository";
import { DrizzlePropertyHistoryRepository } from "../../infrastructure/repositories/DrizzlePropertyHistoryRepository";
import { InspectionController } from "../../application/controllers/InspectionController";
import { RecordEntryInspection } from "../../application/use-cases/RecordEntryInspection";
import { RecordExitInspection } from "../../application/use-cases/RecordExitInspection";
import { LocalFileStorage } from "../../infrastructure/filesystem/LocalFileStorage";

export function registerInspectionsIpc() {
  const inspections = new DrizzleInspectionRepository();
  const properties = new DrizzlePropertyRepository();
  const history = new DrizzlePropertyHistoryRepository();
  const get = new GetInspection(inspections);
  const list = new ListInspections(inspections, properties, history);
  const controller = new InspectionController(
    get,
    list,
    new RecordEntryInspection(inspections, properties, history, new LocalFileStorage()),
    new RecordExitInspection(inspections, properties, history, new LocalFileStorage()),
  );
  ipcMain.handle("inspections:get", (_, id: string) => controller.get(id));
  ipcMain.handle("inspections:list", (_, data: ListInspectionsDTO) => controller.list(data));
}
