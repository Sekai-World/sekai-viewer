import type { Live2DController } from "../../Live2DController";
import type { Snippet } from "../../../../types.d";
import { log } from "../../log";

export default async function SekaiInCenter(
  controller: Live2DController,
  action: Snippet
) {
  const action_detail =
    controller.scenarioData.SpecialEffectData[action.ReferenceIndex];
  log.log(
    "Live2DController",
    "SpecialEffect/SekaiInCenter",
    action,
    action_detail
  );
  void controller.layers.fullcolor.hide(action_detail.Duration * 1000);
  await controller.layers.sekai.draw(
    "in_center",
    action_detail.Duration * 1000
  );
}
