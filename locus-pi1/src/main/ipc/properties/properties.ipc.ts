import { DrizzlePropertyHistoryRepository } from "../../infrastructure/repositories/DrizzlePropertyHistoryRepository";
import { ZodError } from "zod";
import { ipcMain } from "electron";

import {
  CreateProperty,
  CreatePropertyDTO,
} from "../../application/use-cases/CreateProperty";

import { GetProperty } from "../../application/use-cases/GetProperty";
import { ListProperties } from "../../application/use-cases/ListProperties";
import { SearchProperties, SearchPropertiesDTO } from "../../application/use-cases/SearchProperties";
import {
  UpdateProperty,
  UpdatePropertyDTO,
} from "../../application/use-cases/UpdateProperty";
import { DeleteProperty } from "../../application/use-cases/DeleteProperty";

import { DrizzlePropertyRepository } from "../../infrastructure/repositories/DrizzlePropertyRepository";
import { DrizzlePropertyMediaRepository } from "../../infrastructure/repositories/DrizzlePropertyMediaRepository";
import { DrizzleRentalRepository } from "../../infrastructure/repositories/DrizzleRentalRepository";
import { LocalFileStorage } from "../../infrastructure/filesystem/LocalFileStorage";
import { PropertyController } from "../../application/controllers/PropertyController";

export function registerPropertiesIpc() {
  const propertyRepo = new DrizzlePropertyRepository();
  const propertyMediaRepo = new DrizzlePropertyMediaRepository();
  const rentalRepo = new DrizzleRentalRepository();
  const fileStorage = new LocalFileStorage();

  const createProperty = new CreateProperty(propertyRepo);
  const getProperty = new GetProperty(propertyRepo);
  const listProperties = new ListProperties(propertyRepo);
  const searchProperties = new SearchProperties(propertyRepo);
  const updateProperty = new UpdateProperty(propertyRepo, rentalRepo);

  const deleteProperty = new DeleteProperty(
    propertyRepo,
    propertyMediaRepo,
    fileStorage,
    new DrizzlePropertyHistoryRepository(),
    rentalRepo
  );
  const controller = new PropertyController(
    createProperty,
    getProperty,
    listProperties,
    searchProperties,
    updateProperty,
    deleteProperty,
  );

  // CREATE
  ipcMain.handle(
    "properties:create",
    async (_, data: CreatePropertyDTO & { bairro?: string }) => {
      return await controller.create({ ...data, neighborhood: data.neighborhood ?? data.bairro });
    }
  );

  // GET
  ipcMain.handle(
    "properties:get",
    async (_, id: string) => {
      return await controller.get(id);
    }
  );

  // LIST
  ipcMain.handle(
    "properties:list",
    async () => {
      return await controller.list();
    }
  );

  // SEARCH
  ipcMain.handle("properties:search", async (_, data: SearchPropertiesDTO) => {
    try {
      return await controller.search(data || {});
    } catch (e: unknown) {
      if (e instanceof ZodError) {
        return { error: true, message: "Validation error", details: e.issues };
      }
      return { error: true, message: e instanceof Error ? e.message : "Search failed" };
    }
  });

  // UPDATE
  ipcMain.handle(
    "properties:update",
    async (_, data: UpdatePropertyDTO & { bairro?: string }) => {
      return await controller.update({ ...data, neighborhood: data.neighborhood ?? data.bairro });
    }
  );

  // DELETE
  ipcMain.handle(
    "properties:delete",
    async (_, id: string) => {
      return await controller.delete(id);
    }
  );
}