import { CreateProperty, CreatePropertyDTO } from "../use-cases/CreateProperty";
import { DeleteProperty } from "../use-cases/DeleteProperty";
import { GetProperty } from "../use-cases/GetProperty";
import { ListProperties } from "../use-cases/ListProperties";
import { SearchProperties, SearchPropertiesDTO } from "../use-cases/SearchProperties";
import { UpdateProperty, UpdatePropertyDTO } from "../use-cases/UpdateProperty";

export class PropertyController {
  constructor(
    private readonly createProperty: CreateProperty,
    private readonly getProperty: GetProperty,
    private readonly listProperties: ListProperties,
    private readonly searchProperties: SearchProperties,
    private readonly updateProperty: UpdateProperty,
    private readonly deleteProperty: DeleteProperty,
  ) {}

  create(data: CreatePropertyDTO) {
    return this.createProperty.execute(data);
  }

  get(id: string) {
    return this.getProperty.execute(id);
  }

  list() {
    return this.listProperties.execute();
  }

  search(data: SearchPropertiesDTO) {
    return this.searchProperties.execute(data);
  }

  update(data: UpdatePropertyDTO) {
    return this.updateProperty.execute(data);
  }

  async delete(id: string) {
    await this.deleteProperty.execute(id);
    return { success: true };
  }
}
