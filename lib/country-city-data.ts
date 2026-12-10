import { Country, City } from "country-state-city";

export const countryCityData: Record<string, string[]> =
    Object.fromEntries(
        Country.getAllCountries().map((country) => [
            country.name,
            City.getCitiesOfCountry(country.isoCode)?.map(
                (city) => city.name
            ) ?? [],
        ])
    );