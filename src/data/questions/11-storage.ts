import type { QuestionDef } from './types';

export const chapter = 'chapters/11-storage';

export default [
  {
    id: 'stor-001',
    level: 'foundation',
    q: 'Explain the relationship between PersistentVolumes, PersistentVolumeClaims and StorageClasses. Who creates and binds each?',
  },
  {
    id: 'stor-002',
    level: 'intermediate',
    q: 'Describe the CSI architecture in Kubernetes. What do the controller plugin, node plugin and sidecars each do?',
  },
  {
    id: 'stor-003',
    level: 'advanced',
    q: 'Walk through CreateVolume, ControllerPublishVolume, NodeStageVolume and NodePublishVolume. Who calls each, and why are stage and publish separate?',
  },
  {
    id: 'stor-004',
    level: 'intermediate',
    q: 'What problem does WaitForFirstConsumer solve, and how does the scheduler coordinate with the provisioner?',
  },
  {
    id: 'stor-005',
    level: 'foundation',
    q: 'What do the PersistentVolume access modes really mean? Is ReadWriteOnce limited to one Pod?',
  },
  {
    id: 'stor-006',
    level: 'intermediate',
    q: 'How does StatefulSet storage behave across rescheduling, scale-down and node failure?',
  },
  {
    id: 'stor-007',
    level: 'advanced',
    q: 'A StatefulSet Pod cannot start on a new node after its old node died, and events show a FailedAttachVolume error. What is happening and how do you resolve it safely?',
  },
  {
    id: 'stor-008',
    level: 'intermediate',
    q: 'A Pod with a PVC is stuck in ContainerCreating. How do you find which storage stage is failing?',
  },
  {
    id: 'stor-009',
    level: 'advanced',
    q: 'An application on a PersistentVolume shows rising I/O latency. How do you investigate and fix it?',
  },
  {
    id: 'stor-010',
    level: 'foundation',
    q: 'Why might a PVC or PV be stuck in Terminating, and what is the safe way to resolve it?',
  },
] satisfies QuestionDef[];
