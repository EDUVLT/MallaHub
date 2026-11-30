import { cache } from "react";
import { serverApi } from "./server";

export const getUniversities = cache(async () => {
  const api = await serverApi();
  return (await api.GET("/api/academic/universities")).data;
});

export const getCurriculum = cache(
  async (university: string, program: string, curriculum: string) => {
    const api = await serverApi();
    return api.GET(
      "/api/academic/universities/{university}/programs/{program}/curricula/{curriculum}",
      {
        params: { path: { university, program, curriculum } },
      },
    );
  },
);

export const getCourse = cache(async (id: string) => {
  const api = await serverApi();
  return api.GET("/api/academic/courses/{id}", { params: { path: { id } } });
});

export const getCourseCounts = cache(async (id: string) => {
  try {
    const api = await serverApi();
    const [resources, discussions] = await Promise.all([
      api.GET("/api/resources", { params: { query: { courseId: id } } }),
      api.GET("/api/discussions", { params: { query: { courseId: id } } }),
    ]);
    return {
      resources: resources.data?.length,
      discussions: discussions.data?.length,
    };
  } catch {
    return { resources: undefined, discussions: undefined };
  }
});

export const getThread = cache(async (id: string) => {
  const api = await serverApi();
  return api.GET("/api/discussions/{id}", { params: { path: { id } } });
});
