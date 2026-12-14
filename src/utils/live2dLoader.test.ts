import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ILive2DModelData, ILive2dModelListElement } from "../types.d";
import { getModelData } from "./live2dLoader";

type Model3JsonFixture = Pick<ILive2DModelData, "Groups"> & {
  Version: number;
  FileReferences: Pick<
    ILive2DModelData["FileReferences"],
    "Moc" | "Physics" | "Textures"
  >;
};

const emptyModel3Json = (): Model3JsonFixture => ({
  Version: 3,
  FileReferences: {
    Moc: "model.moc3",
    Physics: "model.physics3.json",
    Textures: ["texture_00.png"],
  },
  // Many models ship with an EyeBlink group that lists no parameters.
  Groups: [
    { Target: "Parameter", Name: "EyeBlink", Ids: [] },
    { Target: "Parameter", Name: "LipSync", Ids: [] },
  ],
});

let model3Json: ReturnType<typeof emptyModel3Json> = emptyModel3Json();

vi.mock("./index", () => ({
  getRemoteAssetURL: vi.fn(
    async (endpoint: string) => `https://cdn.test/${endpoint}`
  ),
  live2dFetch: vi.fn(async (url: string) => {
    const body = url.includes("model.model3.json")
      ? JSON.parse(JSON.stringify(model3Json))
      : url.includes("buildmodeldata")
        ? { AdditionalMotionData: [] }
        : null;
    return {
      ok: body !== null,
      status: body === null ? 404 : 200,
      statusText: body === null ? "Not Found" : "OK",
      json: async () => body,
    };
  }),
}));

const modelItem = {
  modelName: "test",
  modelBase: "test",
  modelPath: "test/model",
  modelFile: "model.model3.json",
} as ILive2dModelListElement;

describe("getModelData", () => {
  beforeEach(() => {
    model3Json = emptyModel3Json();
  });

  it("gives the model eye-blink parameters when its EyeBlink group is empty", async () => {
    const data = await getModelData(modelItem);
    const eyeBlink = data.Groups.find((g) => g.Name === "EyeBlink");

    expect(eyeBlink?.Ids).toEqual(["ParamEyeLOpen", "ParamEyeROpen"]);
  });

  it("adds an EyeBlink group when the model3.json has none", async () => {
    model3Json.Groups = model3Json.Groups.filter((g) => g.Name !== "EyeBlink");

    const data = await getModelData(modelItem);
    const eyeBlink = data.Groups.find((g) => g.Name === "EyeBlink");

    expect(eyeBlink?.Ids).toEqual(["ParamEyeLOpen", "ParamEyeROpen"]);
  });

  it("keeps an EyeBlink group that already lists parameters", async () => {
    model3Json.Groups[0].Ids = ["ParamCustomBlink"];

    const data = await getModelData(modelItem);
    const eyeBlink = data.Groups.find((g) => g.Name === "EyeBlink");

    expect(eyeBlink?.Ids).toEqual(["ParamCustomBlink"]);
  });
});
