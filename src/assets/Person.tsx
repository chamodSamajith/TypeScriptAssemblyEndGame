import { useState,useContext } from "react";
import {UserContext} from "../UserContextProvider";

enum Countries {
    Australia = "AUS",
    America = "USA"
}

interface Props {
    name: string;
    age: number;
    isMarried: boolean;
    country : Countries; 
}

export const Person = (props: Props) => {

    const [isShowInfo, setShowInfo] = useState<boolean | null | string>(false);
    const [personBio, setPersonBio] = useState<string | null>(null);

    const toggleInfo = () => {
        setShowInfo((prev) => !prev);
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPersonBio(event.target.value);
    }

    //const {users, addUsers} = useContext(UserContext);

    return (
        <div>
            {isShowInfo && (
                <>
                    <p>Name: {props.name}</p>
                    <p>Age: {props.age}</p>
                    <p>This person is  {props.isMarried ? "Married" : "Not Married"}</p>
                    <p> {props.name} BIO : {personBio == null ? "No Bio Available" : personBio}</p>
                    <input onChange={handleChange}></input>
                </>
            )}

            <button onClick={toggleInfo}> Toglle Info</button>

        </div>
    );
}