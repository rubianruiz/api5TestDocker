import { GetAllPaginatedDTO } from './GetAllPaginatedDTO';
import { GetByIdDTO } from './GetByIdDTO';
import { GetBySearchDTO } from './GetBySearchDTO';

// The QueryBus picks the handler by query class, so each entity needs its own
export class GetAllPaginatedStateDTO extends GetAllPaginatedDTO {}

export class GetByIdStateDTO extends GetByIdDTO {}

export class GetBySearchStateDTO extends GetBySearchDTO {}
