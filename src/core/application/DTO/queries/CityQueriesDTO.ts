import { GetAllPaginatedDTO } from './GetAllPaginatedDTO';
import { GetByIdDTO } from './GetByIdDTO';
import { GetBySearchDTO } from './GetBySearchDTO';

// The QueryBus picks the handler by query class, so each entity needs its own
export class GetAllPaginatedCityDTO extends GetAllPaginatedDTO {}

export class GetByIdCityDTO extends GetByIdDTO {}

export class GetBySearchCityDTO extends GetBySearchDTO {}
