import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { Button, Form, FormItem, FormLabel, FormControl, FormDescription, Input, Select, Checkbox, Switch } = DEMO_COMPONENTS;

export const meta = { id: 'form', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([Button.preload(), Form.preload(), FormItem.preload(), FormLabel.preload(), FormControl.preload(), FormDescription.preload(), Input.preload(), Select.preload(), Checkbox.preload(), Switch.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-4 px-0 sm:px-4 max-w-md mx-auto w-full">
          {/* Ore popup: header strip, 20px body, action strip with one green CTA */}
          <div className="mc-popup-frame">
            <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-center text-base leading-5 text-mc-50">
              Interactive Form System
            </div>
            <Form
              key={demoKey}
              onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                alert('Form submitted successfully!');
              }}
              className="!space-y-0"
            >
              <div className="mc-popup-body space-y-5">
                <FormItem>
                  <FormLabel required>Project Name</FormLabel>
                  <FormControl>
                    <Input defaultValue="EasyUI Studio" placeholder="Enter project name" />
                  </FormControl>
                  <FormDescription>Visible across your team members.</FormDescription>
                </FormItem>

                <FormItem>
                  <FormLabel>Deployment Region</FormLabel>
                  <FormControl>
                    <Select
                      menuTitle="Deployment Region"
                      options={[
                        { value: 'us-east', label: 'US East (N. Virginia)' },
                        { value: 'eu-central', label: 'EU Central (Frankfurt)' },
                        { value: 'ap-southeast', label: 'Asia Pacific (Tokyo)' },
                      ]}
                    />
                  </FormControl>
                </FormItem>

                <div className="mc-separator-top w-full" />

                <div className="space-y-2">
                  <Checkbox label="Enable Edge Caching" defaultChecked />
                  <Switch label="Automatic TLS Certificates" defaultChecked />
                </div>
              </div>

              <div className="mc-popup-actions flex gap-2 px-2 py-3">
                <Button type="reset" variant="secondary" className="min-w-0 flex-1">
                  Reset
                </Button>
                <Button type="submit" variant="primary" className="min-w-0 flex-[2]">
                  Save Configuration
                </Button>
              </div>
            </Form>
          </div>
        </div>
      );
}
