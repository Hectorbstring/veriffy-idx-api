import { checkAndUpdateSdkKey } from "../services/sdkkeyUpdater";

(async () => {
  await checkAndUpdateSdkKey();
})();
