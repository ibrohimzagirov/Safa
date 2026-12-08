export const maxHomeDevices=5;
export const deviceTypes=['جهاز ٥ مراحل','جهاز ٦ مراحل','جهاز ٧ مراحل','جهاز رقمي'];

export const deviceAccessories=[{id:'bottle',ar:'قارورة',ru:'Бутыль'},{id:'cooler',ar:'برادة',ru:'Кулер'}] as const;
export type DeviceAccessory=typeof deviceAccessories[number]['id'];
