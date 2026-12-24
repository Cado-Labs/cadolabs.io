import type { MetaFunction } from "react-router";
import { Form, useActionData, useNavigation } from "react-router";
import VacanciesList from "~/components/vacancies";
import {useEffect, useRef} from "react";
import { data } from "react-router";
import { resolveAppEnv } from "~/utils/env.server";
import { useVacancies } from "~/utils/root-data";
import { sendFeedback } from "~/utils/feedback.server";
import type { AppEnv } from "../../types/env";

export const meta: MetaFunction = () => {
  return [{ title: "Cadolabs - contact" }];
};

type ActionArgs = {
  request: Request;
  context: {
    cloudflare: {
      env: AppEnv;
    };
  };
};

export async function action({ request, context }: ActionArgs) {
  await new Promise((res) => setTimeout(res, 2000));

  try {
    const response = await sendFeedback(resolveAppEnv(context), await request.formData());

    if (response.ok) {
      return data({ ok: true });
    }

    console.error(`Saving feedback failed: HTTP ${response.status}`, await response.text());
  } catch (error) {
    console.error("Saving feedback failed", error);
  }

  return data({ ok: false }, { status: 502 });
}

export default function Contacts() {
  const navigation = useNavigation();
  const result = useActionData<typeof action>();
  // formData is set from the submit until the action result is on the page
  const isSending = Boolean(navigation.formData);
  const vacancies = useVacancies();
  let formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (result?.ok) {
      formRef.current?.reset();
    }
  }, [result]);
  return (
      <div>
        <section className="contact">
          <div className="wrapper">
            <h1>We are an IT company with a <span
                className="marked">high level of experience</span> in <b>consulting</b>, <b>software
              enhancement</b> and <b>business growth solutions</b>
            </h1>
            <div className="contact-form">
              <div className="contact-form-inner">
                <h2>Let’s talk</h2>
                <p>For any inquiries please contact us at <a href="mailto:info@cadolabs.io">info@cadolabs.io</a></p>
                <Form ref={formRef} method="post">
                  <div className="input-outer">
                    <input type="text" placeholder="Your name" name="name" required />
                  </div>
                  <div className="input-outer">
                    <input type="email" placeholder="Email" name="email" pattern="^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,10}$" required />
                  </div>
                  <div className="input-outer">
                    <textarea name="message" id="" cols={30} rows={7} placeholder="Message" required />
                  </div>
                  <div className="input-outer">
                    <button type="submit" value="Send" disabled={isSending}>{isSending ? "Sending…" : "Send"}</button>
                  </div>
                  {result && !isSending &&
                  <div className="form-message" role="status">
                    {result.ok
                      ? <p>Your message has been sent</p>
                      : <p>Something went wrong. Please email us at <a href="mailto:info@cadolabs.io">info@cadolabs.io</a></p>
                    }
                  </div>
                  }
                </Form>
              </div>
            </div>
          </div>
        </section>
        {vacancies.length ? <VacanciesList data={vacancies} /> : null}
      </div>
  );
}
