import { z } from "zod";

const DepFact = z.object({
	name: z.string(),
	range: z.string(),
});

const RuntimeFact = z.object({
	name: z.string(),
	range: z.string(),
});

const ImageFact = z.object({
	name: z.string(),
	range: z.string(),
});

const FileFact = z.object({
	glob: z.string(),
});

const ConfigFact = z.object({
	file: z.string(),
	path: z.string(),
	equals: z.union([z.string(), z.boolean(), z.number()]),
});

const OsFact = z.array(z.string());

const FactCheck = z.union([
	z.object({ dep: DepFact }),
	z.object({ runtime: RuntimeFact }),
	z.object({ image: ImageFact }),
	z.object({ file: FileFact }),
	z.object({ config: ConfigFact }),
	z.object({ os: OsFact }),
]);
export type FactCheck = z.infer<typeof FactCheck>;

export const PredicateSchema: z.ZodType<Predicate> = z.lazy(() =>
	z.object({
		all: z.array(z.union([FactCheck, PredicateSchema])).optional(),
		any: z.array(z.union([FactCheck, PredicateSchema])).optional(),
		none: z.array(z.union([FactCheck, PredicateSchema])).optional(),
	}),
);

export type Predicate = {
	all?: (FactCheck | Predicate)[];
	any?: (FactCheck | Predicate)[];
	none?: (FactCheck | Predicate)[];
};
