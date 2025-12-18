import { IResolvers } from "@graphql-tools/utils";
import { createTrainer, validateTrainer } from "../collections/trainersStore";
import { createPokemon, getPokemons, getPokemonById } from "../collections/pokemonsStore";
import { catchPokemon, freePokemon } from "../collections/ownedPokemonsStore";
import { signToken } from "../auth";
import { getDB } from "../db/mongo";
import { ObjectId } from "mongodb";
import { COLLECTION_OWNED_POKEMONS, COLLECTION_POKEMONS } from "../utils";

export const resolvers: IResolvers = {
    Query: {
        me: async (_, __, { user }) => {
            if (!user) return null;
            return {
                _id: user._id.toString(),
                ...user
            };
        },
        pokemons: async (_, { page, size }) => {
            return getPokemons(page, size);
        },
        pokemon: async (_, { id }) => {
            return getPokemonById(id);
        }
    },
    Mutation: {
        startJourney: async (_, { name, password }) => {
            const trainerId = await createTrainer(name, password);
            return signToken(trainerId);
        },
        login: async (_, { name, password }) => {
            const trainer = await validateTrainer(name, password);
            if (!trainer) throw new Error("Credenciales invalidas ");
            return signToken(trainer._id.toString());
        },
        createPokemon: async (_, args, { user }) => {
            if (!user) throw new Error("Sin Autorizacion");
            return createPokemon(
                args.name,
                args.description,
                args.height,
                args.weight,
                args.types
            );
        },
        catchPokemon: async (_, { pokemonId, nickname }, { user }) => {
            if (!user) throw new Error("Sin Autorizacion");
            return catchPokemon(pokemonId, user._id.toString(), nickname);
        },
        freePokemon: async (_, { ownedPokemonId }, { user }) => {
            if (!user) throw new Error("Sin Autorizacion");
            return freePokemon(ownedPokemonId, user._id.toString());
        }
    },
    Trainer: {
        pokemons: async (parent) => {
            const db = getDB();
            const ids = parent.pokemons.map((id: string) => new ObjectId(id));
            return db
                .collection(COLLECTION_OWNED_POKEMONS)
                .find({ _id: { $in: ids } })
                .toArray();
        }
    },
    OwnedPokemon: {
        pokemon: async (parent) => {
            const db = getDB();
            return db
                .collection(COLLECTION_POKEMONS)
                .findOne({ _id: new ObjectId(parent.pokemon) });
        }
    }
};