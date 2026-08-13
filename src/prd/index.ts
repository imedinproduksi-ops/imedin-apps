import { FullPRDSpecification } from './types';
import { prdMeta, prdOverview, prdUserRoles } from './systemOverview';
import { prdFunctionalRequirements } from './functionalRequirements';
import { prdDataModels } from './dataModels';
import { prdNonFunctionalRequirements } from './nonFunctionalRequirements';

export * from './types';
export * from './systemOverview';
export * from './functionalRequirements';
export * from './dataModels';
export * from './nonFunctionalRequirements';

export const IMEDIN_PRD: FullPRDSpecification = {
  meta: prdMeta,
  overview: prdOverview,
  userRoles: prdUserRoles,
  functionalRequirements: prdFunctionalRequirements,
  dataModelSpecification: prdDataModels,
  nonFunctionalRequirements: prdNonFunctionalRequirements,
};

export default IMEDIN_PRD;
