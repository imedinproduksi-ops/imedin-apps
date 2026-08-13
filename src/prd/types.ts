/**
 * PRD Types & Specifications Schema
 */

export interface PRDMeta {
  systemName: string;
  codeName: string;
  version: string;
  lastUpdated: string;
  environment: string;
  status: 'ACTIVE' | 'DRAFT' | 'DEPRECATED';
}

export interface PRDOverview {
  title: string;
  summary: string;
  problemStatement: string;
  targetObjectives: string[];
}

export interface PRDUserRole {
  role: string;
  permissions: string[];
  description: string;
}

export interface PRDFeature {
  id: string;
  title: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  acceptanceCriteria: string[];
}

export interface PRDModule {
  module: string;
  features: PRDFeature[];
}

export interface PRDDataModel {
  entity: string;
  description: string;
  keyFields: string[];
}

export interface PRDNonFunctionalRequirement {
  category: string;
  specification: string;
}

export interface FullPRDSpecification {
  meta: PRDMeta;
  overview: PRDOverview;
  userRoles: PRDUserRole[];
  functionalRequirements: PRDModule[];
  dataModelSpecification: PRDDataModel[];
  nonFunctionalRequirements: PRDNonFunctionalRequirement[];
}
