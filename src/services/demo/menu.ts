import { demoProductCatalogue } from "@/services/demo/catalogue";
import type { MenuService } from "@/services/contracts";

export const demoMenuService: MenuService = {
  async listMenuItems(options = {}) {

    const all = await demoProductCatalogue.listProducts();
    return all.filter(
      (product) =>
        (product.kind === "restaurant" || product.kind === "drink") &&
        (!options.categoryId || product.categoryId === options.categoryId),
    );
  },
};
