import { ObjectId } from "mongodb";
import { getDB } from "../db/mongo";
import {
    COLLECTION_OWNED_POKEMONS,
    COLLECTION_TRAINERS,
} from "../utils";

const rand = () => Math.floor(Math.random() * 100) + 1;

export const catchPokemon = async (
    pokemonId: string,
    trainerId: string,
    nickname?: string
) => {
    const db = getDB();
    const trainer = await db
        .collection(COLLECTION_TRAINERS)
        .findOne({ _id: new ObjectId(trainerId) });

    if (!trainer) throw new Error("Entrenador no encontrado");
    if (trainer.pokemons.length >= 6)
        throw new Error("Has alcanzado el numero maximo de pokemones");

    const result = await db.collection(COLLECTION_OWNED_POKEMONS).insertOne({
        pokemon: pokemonId,
        nickname,
        attack: rand(),
        defense: rand(),
        speed: rand(),
        special: rand(),
        level: rand(),
    });

    await db.collection(COLLECTION_TRAINERS).updateOne(
        { _id: new ObjectId(trainerId) },
        { $addToSet: { pokemons: result.insertedId.toString() } }
    );

    return db
        .collection(COLLECTION_OWNED_POKEMONS)
        .findOne({ _id: result.insertedId });
};

export const freePokemon = async (
    ownedPokemonId: string,
    trainerId: string
) => {
    const db = getDB();
    const trainerObjectId = new ObjectId(trainerId);

    const trainer = await db
    .collection(COLLECTION_TRAINERS)
    .findOne({ _id: trainerObjectId });

if (!trainer) throw new Error("Entrenador no encontrado");
// me encontre con un error de lo estricto que es Typescript, asi que verifique que el trainer no fuese null, para decir si es o no el pokemon de alguien
if (!trainer.pokemons.includes(ownedPokemonId))
    throw new Error("No es tu pokemon");

    await db
        .collection(COLLECTION_OWNED_POKEMONS)
        .deleteOne({ _id: new ObjectId(ownedPokemonId) });

    await db.collection(COLLECTION_TRAINERS).updateOne(
        { _id: trainerObjectId },
        { $pull: { pokemons: ownedPokemonId } } as any 
        //deberia funcionar quitando el any, pero el tipado de typescript me lo estaba marcando con un error (a mi si me funcionó sin el)

    );

    return db
        .collection(COLLECTION_TRAINERS)
        .findOne({ _id: trainerObjectId });
};