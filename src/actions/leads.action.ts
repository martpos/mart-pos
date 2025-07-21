"use server";

import { supabase } from "@/lib/supabase";
import ReactPixel from "react-facebook-pixel";

const handleLead = (number_form: number) => {
  ReactPixel.track("Lead", {
    content_name: `Mart POS Waitlist Form ${number_form}`,
    value: 0,
    currency: "USD",
  });
};

export async function leadsAction(email: string, number_form: number) {
  handleLead(number_form);
  const { data, error } = await supabase
    .from("leads")
    .insert([{ email }])
    .select();

  if (error) {
    console.error("Error inserting lead:", error.message);
    return {
      error: error,
      data: null,
    };
  }

  if (data) {
    console.log("Lead inserted successfully:", data);
    return {
      error: null,
      data: data,
    };
  }
}
