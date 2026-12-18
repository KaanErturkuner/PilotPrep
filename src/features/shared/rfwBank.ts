import subjects from '../../../data/rfw/subjects.json';
import air from '../../../data/rfw/air-law.json';
import agk from '../../../data/rfw/agk.json';
import hp from '../../../data/rfw/human-performance.json';
import ops from '../../../data/rfw/operational-procedures.json';
import pp from '../../../data/rfw/performance-planning.json';
import gn from '../../../data/rfw/general-navigation.json';
import rn from '../../../data/rfw/radio-navigation.json';
import pof from '../../../data/rfw/principles-of-flight.json';
import met from '../../../data/rfw/meteorology.json';
import { RfwQuestionFile, SubjectsFile, type RfwQuestion, type Subject } from '../../schemas/rfw';

/** RFW subjects and parsed questions, shared by Flight Deck, the daily brief and the black box. */
export const rfwSubjects: Subject[] = SubjectsFile.parse(subjects);

export const rfwQuestionById = new Map<string, RfwQuestion>(
  [air, agk, hp, ops, pp, gn, rn, pof, met]
    .flatMap((file) => RfwQuestionFile.parse(file))
    .map((q) => [q.id, q] as const),
);
