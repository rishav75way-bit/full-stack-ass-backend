import { mailTransporter } from '../config/mail';

interface SendMailInput {
  to: string;
  subject: string;
  html: string;
}

export const sendMail = async ({
  to,
  subject,
  html,
}: SendMailInput): Promise<void> => {
  await mailTransporter.sendMail({
    from: '"WikiHub" <no-reply@wikihub.com>',
    to,
    subject,
    html,
  });
};
